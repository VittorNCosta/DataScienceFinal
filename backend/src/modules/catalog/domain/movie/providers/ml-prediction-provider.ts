import type { Movie } from "../entities/movie";

export interface MlTrainingMetrics {
    trained: boolean;
    samples: number;
    trainSize: number;
    testSize: number;
    metrics: {
        accuracy: number;
        precision: number;
        recall: number;
        f1: number;
    };
}

export interface MlPrediction {
    title: string;
    isWellRated: boolean;
    probability: number;
}

/**
 * Contrato do provedor de Machine Learning (microsserviço Python).
 * Abstrai o treino e a predição do modelo Random Forest.
 */
export abstract class MlPredictionProvider {
    abstract train(movies: Movie[]): Promise<MlTrainingMetrics>;
    abstract predict(movies: Movie[]): Promise<MlPrediction[]>;
}
