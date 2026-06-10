# Entrega — Trabalho Final de Data Science

**Tema:** Classificação de filmes bem avaliados (avaliação de filmes / streaming)
**Integrantes:** Vittor Niquele da Costa · Lucas Livramento
**Curso:** Engenharia de Software — 7º Período
**Turma:** B — **Data de entrega:** 16/06/2026

> Pipeline **ETL → Machine Learning → Carga** com interface web. O sistema extrai
> dados de filmes de 3 fontes, limpa/normaliza, treina um **Random Forest** para prever
> se um filme é "bem avaliado" (nota IMDB ≥ 6,0) e disponibiliza os resultados em
> banco de dados, relatório PDF e dashboard.

---

## 1. Atendimento aos requisitos do enunciado

| Requisito do professor | Como foi atendido | Evidência (arquivo) |
|---|---|---|
| **Ciclo ETL completo** (Extração → Transformação → Carga) | Pipeline orquestrado de ponta a ponta | [run-etl.ts](backend/src/scripts/run-etl.ts) · [run-etl-use-case.ts](backend/src/modules/catalog/application/use-cases/run-etl-use-case.ts) |
| **Extração — 3+ fontes distintas** | (1) API TMDB · (2) CSV Netflix · (3) Web IMDB | ver tabela de fontes abaixo |
| **Extração — ≥ 2 métodos** (BD, página Web, PDF, Word, CSV) | **CSV** (Netflix) + **página Web** (IMDB) + **API/HTTP** (TMDB) | idem |
| **Dados limpos e organizados** | Deduplicação por título, merge de fontes, normalização de idioma/ano/gênero | [movie-transform-service.ts](backend/src/modules/catalog/domain/movie/services/movie-transform-service.ts) |
| **Treinados por IA / Machine Learning** | **Random Forest** (scikit-learn) com split treino/teste | [train.py](ml-service/train.py) · [model_utils.py](ml-service/model_utils.py) |
| **Carga — ≥ 3 métodos** (Word, PDF, Excel, BD, Power BI, HTML) | (1) **Banco de Dados** MongoDB Atlas · (2) **PDF** · (3) **página HTML** (dashboard) | ver tabela de carga abaixo |
| **Tema relevante** (sociedade/internet/indústria) | Avaliação de filmes em serviços de streaming — consumo de massa na internet | — |
| **Interface (janela ou front)** | Dashboard web em React | [frontend/](frontend/) |
| **Apresentado ao professor** | Apresentação ao vivo do sistema rodando | — |

### Extração — 3 fontes / métodos

| # | Fonte | Método | Implementação |
|---|---|---|---|
| 1 | **TMDB** (The Movie Database) | API HTTP (JSON) | [tmdb-api-provider.ts](backend/src/modules/catalog/infra/movie/providers/tmdb-api-provider.ts) |
| 2 | **Netflix Originals** | Arquivo **CSV** | [csv-netflix-provider.ts](backend/src/modules/catalog/infra/movie/providers/csv-netflix-provider.ts) · [data/NetflixOriginals.csv](data/NetflixOriginals.csv) |
| 3 | **IMDB** (fan favorites) | **Página Web** (JSON do IMDB) | [imdb-web-provider.ts](backend/src/modules/catalog/infra/movie/providers/imdb-web-provider.ts) |

### Carga — 3 métodos

| # | Método | Implementação |
|---|---|---|
| 1 | **Banco de Dados** — MongoDB Atlas | [mongo-movie-repository.ts](backend/src/modules/catalog/infra/movie/database/repositories/mongo-movie-repository.ts) |
| 2 | **PDF** — relatório exportável | [pdfkit-report-provider.ts](backend/src/modules/catalog/infra/movie/providers/pdfkit-report-provider.ts) (rota `GET /movies/export/pdf`) |
| 3 | **Página HTML** — dashboard | [frontend/](frontend/) |

---

## 2. Arquitetura (3 serviços)

| Serviço | Stack | Papel |
|---|---|---|
| [`backend/`](backend/) | Bun + TypeScript + Fastify + Mongoose + tsyringe + Zod (DDD/Clean Arch) | ETL, API REST e orquestração |
| [`ml-service/`](ml-service/) | Python + FastAPI + scikit-learn | Treino e predição do Random Forest |
| [`frontend/`](frontend/) | React + Vite + Recharts | Dashboard (interface) |

**Fluxo:**

```
TMDB API ─┐
CSV Netflix ─┼─► Extração ─► Transformação (limpeza/dedup) ─► MongoDB Atlas (Carga)
IMDB Web ─┘                                  │
                                             ├─► ML service (Random Forest) ─► predições
                                             ├─► PDF (relatório)
                                             └─► Dashboard React (HTML)
```

### Modelo de Machine Learning
- **Algoritmo:** RandomForestClassifier (`n_estimators=200`, `class_weight="balanced"`, `random_state=42`).
- **Alvo:** `is_well_rated` = nota IMDB ≥ 6,0.
- **Features:** `release_year`, `runtime` (numéricas) + `genre`, `language` (categóricas, via OneHotEncoder).
- **Avaliação:** separação treino/teste (`train_test_split`) com métricas accuracy, precision, recall e F1.

---

## 3. Como executar (local)

**Pré-requisitos:** [Bun](https://bun.sh) ≥ 1.3, [Node](https://nodejs.org) ≥ 20, [Python](https://python.org) ≥ 3.12. As dependências já estão instaladas e o `.env` já está preenchido.

Abra **3 terminais** (PowerShell) e rode, nesta ordem:

**Terminal 1 — ML service**
```powershell
cd "ml-service"
.\.venv\Scripts\python.exe -m uvicorn app:app --port 8000
```

**Terminal 2 — Backend**
```powershell
cd "backend"
bun run dev
```

**Terminal 3 — Frontend**
```powershell
cd "frontend"
bun run dev
```

Abra **http://localhost:5173** e, no dashboard:
**▶ Rodar ETL** → **🧠 Treinar & Classificar** → ver gráficos/tabela → **📄 Exportar PDF**.

---

## 4. Resultados obtidos (exemplo de uma execução)

> Os números variam a cada execução (fontes ao vivo), mas ficam nesta ordem de grandeza.

- **Extração:** CSV 584 · TMDB 100 · IMDB 33 filmes.
- **Transformação:** deduplicação por título aplicada (merge entre fontes).
- **Carga:** ~716 filmes no MongoDB Atlas.
- **Modelo (Random Forest):** accuracy ≈ **0,73** · precision ≈ **0,74** · recall ≈ **0,88** · F1 ≈ **0,81** (584 amostras rotuladas; ~467 treino / ~117 teste).
- **Saídas:** banco populado, relatório PDF gerado e dashboard com cards, gráficos (pizza/barras) e tabela filtrável.

---

## 5. Verificação de qualidade

```powershell
cd "backend"; bun run lint:check   # type-check (tsc) — sem erros
cd "backend"; bun run test:run     # testes unitários (Vitest) — 3 verdes
cd "frontend"; bun run build       # build de produção — OK
```

---

## 6. Observações honestas

- **IMDB:** o IMDB bloqueia *web scraping* das páginas HTML por IP (responde HTTP 202 anti-bot).
  O provider tenta a página oficial de *fan favorites* (funciona em redes residenciais) e, se for
  bloqueado, cai automaticamente no **endpoint JSON de sugestões do IMDB**, que devolve os títulos
  populares por *rank*. Assim a 3ª fonte sempre produz dados.
- **Testes:** há testes unitários no backend; o frontend foi validado por build e teste manual ao vivo (sem suíte automatizada).
- **Segredos:** chave da API TMDB e string do MongoDB ficam em [backend/.env](backend/.env) (não versionar em repositório público).
```
