"""API de Machine Learning (FastAPI).

Endpoints:
- GET  /health          -> status do serviço e se há modelo treinado
- POST /train           -> treina o modelo com registros enviados pelo backend
- POST /predict         -> prevê "bem avaliado" para uma lista de filmes
"""
from __future__ import annotations

from typing import Any, Optional

import pandas as pd
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from model_utils import FEATURES, load_model, records_to_frame
from train import load_csv_records, train_from_records

app = FastAPI(title="ML Service - Classificação de Filmes", version="1.0.0")


class MovieRecord(BaseModel):
    title: Optional[str] = None
    genre: Optional[str] = None
    language: Optional[str] = None
    releaseYear: Optional[int] = None
    runtime: Optional[float] = None
    isWellRated: Optional[bool] = None


class TrainRequest(BaseModel):
    records: Optional[list[MovieRecord]] = None


class PredictRequest(BaseModel):
    records: list[MovieRecord]


class Prediction(BaseModel):
    title: Optional[str]
    isWellRated: bool
    probability: float


@app.get("/health")
def health() -> dict[str, Any]:
    return {"status": "ok", "modelTrained": load_model() is not None}


@app.post("/train")
def train(request: TrainRequest) -> dict[str, Any]:
    if request.records:
        records = [r.model_dump() for r in request.records]
    else:
        # Sem registros no corpo: treina a partir do CSV local (fallback).
        records = load_csv_records()

    try:
        return train_from_records(records)
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error


@app.post("/predict", response_model=list[Prediction])
def predict(request: PredictRequest) -> list[Prediction]:
    pipeline = load_model()
    if pipeline is None:
        raise HTTPException(
            status_code=409,
            detail="Modelo ainda não treinado. Chame /train primeiro.",
        )

    records = [r.model_dump() for r in request.records]
    df: pd.DataFrame = records_to_frame(records)[FEATURES]

    probabilities = pipeline.predict_proba(df)[:, 1]
    predictions: list[Prediction] = []
    for record, prob in zip(records, probabilities):
        predictions.append(
            Prediction(
                title=record.get("title"),
                isWellRated=bool(prob >= 0.5),
                probability=round(float(prob), 4),
            )
        )
    return predictions
