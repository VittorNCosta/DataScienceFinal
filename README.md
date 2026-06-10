# Trabalho Final — Data Science: Classificação de Filmes Bem Avaliados

Pipeline **ETL → Machine Learning → Carga** com interface web, sobre o tema de
**avaliação de filmes/streaming**. Classifica se um filme é "bem avaliado"
(nota IMDB ≥ 6,0) usando **Random Forest**.

Arquitetura em 3 serviços:

| Serviço | Stack | Papel |
|---------|-------|-------|
| [`backend/`](backend/) | Bun + TypeScript + Fastify + Mongoose + tsyringe + Zod (DDD/Clean Arch) | ETL (extração/transformação/carga), API e orquestração |
| [`ml-service/`](ml-service/) | Python + FastAPI + scikit-learn | Treino e predição do Random Forest |
| [`frontend/`](frontend/) | React + Vite + Recharts | Dashboard (interface obrigatória) |

> Padrões de código em [IA_rules.md](IA_rules.md), [STYLE_GUIDE.md](STYLE_GUIDE.md) e
> [FOLDER_STRUCTURE.md](FOLDER_STRUCTURE.md). Agentes do projeto em [.claude/agents/](.claude/agents/).

---

## Como o trabalho atende aos requisitos

| Requisito | Implementação |
|-----------|---------------|
| **Extração — 3 fontes / ≥2 métodos** | API TMDB ([tmdb-api-provider.ts](backend/src/modules/catalog/infra/movie/providers/tmdb-api-provider.ts)) · CSV Netflix ([csv-netflix-provider.ts](backend/src/modules/catalog/infra/movie/providers/csv-netflix-provider.ts)) · Web scraping IMDB ([imdb-web-provider.ts](backend/src/modules/catalog/infra/movie/providers/imdb-web-provider.ts)) |
| **Transformação** | Dedup/merge/normalização ([movie-transform-service.ts](backend/src/modules/catalog/domain/movie/services/movie-transform-service.ts)) |
| **IA / Machine Learning** | Random Forest com split treino/teste ([ml-service/train.py](ml-service/train.py)) |
| **Carga — ≥3 métodos** | MongoDB Atlas · Exportação PDF · Dashboard HTML |
| **Interface** | Dashboard React ([frontend/](frontend/)) |

---

## Pré-requisitos

- [Bun](https://bun.sh) ≥ 1.3, [Node](https://nodejs.org) ≥ 20, [Python](https://python.org) ≥ 3.12
- Conta **MongoDB Atlas** (connection string) e **chave da API TMDB**

## Passo a passo

### 1. ML service (Python)

```bash
cd ml-service
python -m venv .venv
.venv\Scripts\activate        # Windows
pip install -r requirements.txt
python train.py               # treina a partir do CSV (gera model.joblib + métricas)
uvicorn app:app --port 8000   # sobe a API de ML
```

### 2. Backend (Bun)

```bash
cd backend
copy .env.example .env        # edite TMDB_API_KEY e MONGO_URI
bun install
bun run etl                   # roda o ETL: extrai -> transforma -> grava no Mongo
bun run dev                   # sobe a API em http://localhost:3333
```

Endpoints principais:

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/etl/run` | Executa o ETL completo |
| POST | `/etl/classify` | Treina o modelo e classifica o catálogo |
| GET | `/movies` | Lista filmes (filtros `genre`, `isWellRated`) |
| GET | `/movies/stats` | Estatísticas agregadas |
| GET | `/movies/export/pdf` | Baixa o relatório em PDF |

### 3. Frontend (React)

```bash
cd frontend
bun install
bun run dev                   # http://localhost:5173 (proxy /api -> :3333)
```

No dashboard: **Rodar ETL** → **Treinar & Classificar** → ver gráficos/tabela →
**Exportar PDF**.

---

## Testes e verificação

```bash
cd backend && bun run test:run   # testes unitários (Vitest)
cd backend && bun run lint:check # type-check (tsc)
cd frontend && bun run build     # build de produção
```

## Fluxo de dados

```
TMDB API ─┐
CSV Netflix ─┼─► Extract ─► Transform (limpeza/dedup) ─► MongoDB Atlas (Load)
IMDB Web ─┘                                   │
                                              ├─► ML service (Random Forest) ─► predições
                                              ├─► PDF (relatório)
                                              └─► Dashboard React (HTML)
```
