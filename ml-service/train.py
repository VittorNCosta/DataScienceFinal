"""Treino do modelo Random Forest de classificação de filmes "bem avaliados".

Uso padrão (standalone, a partir do CSV da Netflix):
    python train.py

Também é reutilizado pela API (`/train`) passando uma lista de registros.
"""
from __future__ import annotations

import os
from typing import Any

import pandas as pd
from sklearn.metrics import (
    accuracy_score,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import train_test_split

from model_utils import (
    FEATURES,
    TARGET,
    WELL_RATED_THRESHOLD,
    build_pipeline,
    records_to_frame,
    save_model,
)

CSV_PATH = os.path.join(
    os.path.dirname(__file__), "..", "data", "NetflixOriginals.csv"
)


def load_csv_records() -> list[dict[str, Any]]:
    """Lê o CSV da Netflix e gera registros rotulados (IMDB >= limiar)."""
    try:
        df = pd.read_csv(CSV_PATH, encoding="utf-8")
    except UnicodeDecodeError:
        df = pd.read_csv(CSV_PATH, encoding="latin-1")
    df["Premiere"] = pd.to_datetime(df["Premiere"], errors="coerce")
    records: list[dict[str, Any]] = []
    for _, row in df.iterrows():
        imdb = row.get("IMDB Score")
        records.append(
            {
                "releaseYear": (
                    int(row["Premiere"].year)
                    if pd.notna(row["Premiere"])
                    else None
                ),
                "runtime": (
                    float(row["Runtime"]) if pd.notna(row["Runtime"]) else None
                ),
                "genre": row.get("Genre"),
                "language": (
                    str(row["Language"]).split("/")[0]
                    if pd.notna(row.get("Language"))
                    else None
                ),
                "isWellRated": (
                    bool(imdb >= WELL_RATED_THRESHOLD)
                    if pd.notna(imdb)
                    else None
                ),
            }
        )
    return records


def train_from_records(records: list[dict[str, Any]]) -> dict[str, Any]:
    """Treina o modelo com split treino/teste e retorna as métricas."""
    df = records_to_frame(records)
    df = df.dropna(subset=[TARGET])

    if len(df) < 10:
        raise ValueError(
            "Dados insuficientes para treinar (mínimo de 10 registros rotulados)."
        )

    x = df[FEATURES]
    y = df[TARGET].astype(int)

    x_train, x_test, y_train, y_test = train_test_split(
        x, y, test_size=0.2, random_state=42, stratify=y
    )

    pipeline = build_pipeline()
    pipeline.fit(x_train, y_train)
    save_model(pipeline)

    y_pred = pipeline.predict(x_test)
    return {
        "trained": True,
        "samples": int(len(df)),
        "trainSize": int(len(x_train)),
        "testSize": int(len(x_test)),
        "metrics": {
            "accuracy": round(float(accuracy_score(y_test, y_pred)), 4),
            "precision": round(
                float(precision_score(y_test, y_pred, zero_division=0)), 4
            ),
            "recall": round(
                float(recall_score(y_test, y_pred, zero_division=0)), 4
            ),
            "f1": round(float(f1_score(y_test, y_pred, zero_division=0)), 4),
        },
    }


if __name__ == "__main__":
    result = train_from_records(load_csv_records())
    print("[OK] Modelo treinado a partir do CSV da Netflix")
    print(f"   Amostras rotuladas: {result['samples']}")
    print(f"   Treino/Teste: {result['trainSize']}/{result['testSize']}")
    print("   Metricas (conjunto de teste):")
    for name, value in result["metrics"].items():
        print(f"     - {name}: {value}")
