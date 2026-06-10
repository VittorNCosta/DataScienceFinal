# ML Service — Classificação de Filmes Bem Avaliados

Microsserviço Python (FastAPI + scikit-learn) que treina um **Random Forest**
para classificar se um filme é "bem avaliado" (nota IMDB ≥ 6.0).

## Setup

```bash
cd ml-service
python -m venv .venv
# Windows:
.venv\Scripts\activate
# Linux/Mac:
# source .venv/bin/activate
pip install -r requirements.txt
```

## Treinar (standalone, a partir do CSV da Netflix)

```bash
python train.py
```

Gera `model.joblib` e imprime as métricas (accuracy/precision/recall/f1) no conjunto de teste.

## Rodar a API

```bash
uvicorn app:app --reload --port 8000
```

Docs interativas: http://127.0.0.1:8000/docs

## Endpoints

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/health` | Status + se há modelo treinado |
| POST | `/train` | Treina com `{ "records": [...] }` (ou CSV local se vazio) |
| POST | `/predict` | Prediz para `{ "records": [...] }` → label + probabilidade |

Os `records` usam o mesmo formato do backend (camelCase): `title`, `genre`,
`language`, `releaseYear`, `runtime`, `isWellRated`.
