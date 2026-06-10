import { env } from "@/config/env";
import {
    MlPrediction,
    MlPredictionProvider,
    MlTrainingMetrics,
} from "@/modules/catalog/domain/movie/providers/ml-prediction-provider";
import { injectable } from "tsyringe";

import type { Movie } from "@/modules/catalog/domain/movie/entities/movie";

/** Serializa um filme no formato esperado pela API de ML (camelCase). */
function toMlRecord(movie: Movie) {
    return {
        title: movie.title,
        genre: movie.genre,
        language: movie.language,
        releaseYear: movie.releaseYear,
        runtime: movie.runtime,
        isWellRated: movie.isWellRated,
    };
}

/**
 * Implementação do provedor de ML via HTTP contra o microsserviço Python
 * (FastAPI). Endpoints: `/train` e `/predict`.
 */
@injectable()
export class HttpMlProvider extends MlPredictionProvider {
    async train(movies: Movie[]): Promise<MlTrainingMetrics> {
        const response = await fetch(`${env.ML_SERVICE_URL}/train`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ records: movies.map(toMlRecord) }),
        });

        if (!response.ok) {
            throw new Error(
                `ML service /train respondeu ${response.status}: ${await response.text()}`
            );
        }

        return (await response.json()) as MlTrainingMetrics;
    }

    async predict(movies: Movie[]): Promise<MlPrediction[]> {
        const response = await fetch(`${env.ML_SERVICE_URL}/predict`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ records: movies.map(toMlRecord) }),
        });

        if (!response.ok) {
            throw new Error(
                `ML service /predict respondeu ${response.status}: ${await response.text()}`
            );
        }

        return (await response.json()) as MlPrediction[];
    }
}
