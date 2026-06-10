"""Utilitários compartilhados de Machine Learning (features, pipeline, persistência).

Usado tanto pelo treino (`train.py`) quanto pela API de predição (`app.py`).
"""
from __future__ import annotations

import os
from typing import Any

import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder

MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.joblib")

# Nota IMDB mínima para "bem avaliado" (mesma regra do backend TS).
WELL_RATED_THRESHOLD = 6.0

NUMERIC_FEATURES = ["release_year", "runtime"]
CATEGORICAL_FEATURES = ["genre", "language"]
FEATURES = NUMERIC_FEATURES + CATEGORICAL_FEATURES
TARGET = "is_well_rated"


def build_pipeline() -> Pipeline:
    """Cria o pipeline: one-hot nas categóricas + RandomForest."""
    preprocessor = ColumnTransformer(
        transformers=[
            (
                "categoricas",
                OneHotEncoder(handle_unknown="ignore"),
                CATEGORICAL_FEATURES,
            ),
        ],
        remainder="passthrough",
    )

    return Pipeline(
        steps=[
            ("preprocess", preprocessor),
            (
                "model",
                RandomForestClassifier(
                    n_estimators=200,
                    max_depth=None,
                    random_state=42,
                    class_weight="balanced",
                ),
            ),
        ]
    )


def records_to_frame(records: list[dict[str, Any]]) -> pd.DataFrame:
    """Converte registros (do backend ou do CSV) num DataFrame de features."""
    rows = []
    for r in records:
        rows.append(
            {
                "release_year": r.get("releaseYear") or r.get("release_year"),
                "runtime": r.get("runtime"),
                "genre": (r.get("genre") or "Desconhecido"),
                "language": (r.get("language") or "Desconhecido"),
                "is_well_rated": r.get("isWellRated", r.get("is_well_rated")),
            }
        )
    df = pd.DataFrame(rows, columns=FEATURES + [TARGET])
    # Imputação simples de numéricos ausentes pela mediana.
    for col in NUMERIC_FEATURES:
        median = df[col].median()
        df[col] = df[col].fillna(median if pd.notna(median) else 0)
    df["genre"] = df["genre"].fillna("Desconhecido")
    df["language"] = df["language"].fillna("Desconhecido")
    return df


def save_model(pipeline: Pipeline) -> None:
    joblib.dump(pipeline, MODEL_PATH)


def load_model() -> Pipeline | None:
    if os.path.exists(MODEL_PATH):
        return joblib.load(MODEL_PATH)
    return None
