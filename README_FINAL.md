# README Final — Entradas e Saídas do ETL

Tema: **Classificação de filmes "bem avaliados"** (nota IMDB ≥ 6,0) com **Random Forest**.

O trabalho ([docs/Trabalho.md](docs/Trabalho.md)) exige **3 fontes de entrada** (Extração,
usando ao menos 2 métodos) e **3 métodos de saída** (Carga). Este documento mostra,
de forma simples, **onde cada uma está** no código.

---

## 🟢 3 Formas de ENTRADA (Extração)

Cada fonte lê os dados de um jeito diferente e devolve uma lista de filmes (`Movie`).

| # | Fonte | Método | Arquivo | O que faz |
|---|-------|--------|---------|-----------|
| 1 | **Netflix** | 📄 Arquivo **CSV** | [csv-netflix-provider.ts](backend/src/modules/catalog/infra/movie/providers/csv-netflix-provider.ts) | Lê o arquivo local [`data/NetflixOriginals.csv`](data/) (base do Kaggle) e transforma cada linha em um filme. |
| 2 | **TMDB** | 🌐 **API / HTTP** | [tmdb-api-provider.ts](backend/src/modules/catalog/infra/movie/providers/tmdb-api-provider.ts) | Consome a API REST do The Movie Database (`api.themoviedb.org`, lista *top rated*), usando a chave `TMDB_API_KEY`. |
| 3 | **IMDB** | 🕸️ **Web (scraping)** | [imdb-web-provider.ts](backend/src/modules/catalog/infra/movie/providers/imdb-web-provider.ts) | Raspa a página de *Fan Favorites* do IMDB (lê o JSON `__NEXT_DATA__` do HTML); se for bloqueada, cai no endpoint de sugestões. |

> São **2 métodos diferentes** no mínimo (CSV + Web + API = 3 métodos), atendendo ao requisito.

---

## 🔵 3 Formas de SAÍDA (Carga)

Depois de extrair e transformar (limpeza/deduplicação em
[movie-transform-service.ts](backend/src/modules/catalog/domain/movie/services/movie-transform-service.ts)),
os dados saem por **3 caminhos diferentes**.

| # | Destino | Método | Arquivo | Como acionar |
|---|---------|--------|---------|--------------|
| 1 | **MongoDB Atlas** | 🗄️ Banco de Dados | [mongo-movie-repository.ts](backend/src/modules/catalog/infra/movie/database/repositories/mongo-movie-repository.ts) | Botão **▶ Rodar ETL** (`POST /etl/run`) grava os filmes no banco. |
| 2 | **Relatório PDF** | 📑 Arquivo PDF | [pdfkit-report-provider.ts](backend/src/modules/catalog/infra/movie/providers/pdfkit-report-provider.ts) | Botão **📄 Exportar PDF** (`GET /movies/export/pdf`) baixa o relatório. |
| 3 | **Dashboard** | 🖥️ Página HTML | [frontend/src/App.tsx](frontend/src/App.tsx) | Abrir `http://localhost:5173` — gráficos e tabela na tela. |

---

## 🔄 Fluxo resumido

```
ENTRADA (Extração)            TRANSFORMAÇÃO            SAÍDA (Carga)
─────────────────             ─────────────            ─────────────
📄 CSV (Netflix) ─┐
🌐 API (TMDB) ────┼─► limpeza + dedup ─┬─► 🗄️ MongoDB Atlas
🕸️ Web (IMDB) ────┘                    ├─► 📑 PDF (relatório)
                                       └─► 🖥️ Dashboard HTML (React)
                                              ▲
                          🧠 Random Forest (ml-service) classifica
```

---

## ▶️ Como rodar (resumo)

São 3 serviços, cada um em um terminal:

```powershell
# 1) Backend (porta 3333) — obrigatório
cd backend
bun run dev

# 2) Frontend (porta 5173) — obrigatório
cd frontend
bun run dev

# 3) ML service (porta 8000) — só para "Treinar & Classificar"
cd ml-service
.\.venv\Scripts\python.exe -m uvicorn app:app --reload --port 8000
```

Abra **http://localhost:5173** e use:
**▶ Rodar ETL** → **🧠 Treinar & Classificar** → ver gráficos/tabela → **📄 Exportar PDF**.

> Detalhes completos de instalação e endpoints no [README.md](README.md) principal.
