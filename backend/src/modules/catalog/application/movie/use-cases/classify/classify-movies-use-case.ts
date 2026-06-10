import HttpStatusCode from "@/core/enums/http-status-code";
import { UseCaseError } from "@/core/errors/use-case-error";
import { MlPredictionProvider } from "@/modules/catalog/domain/movie/providers/ml-prediction-provider";
import { MovieRepository } from "@/modules/catalog/domain/movie/repositories/movie-repository";
import { inject, injectable } from "tsyringe";

import type { MlTrainingMetrics } from "@/modules/catalog/domain/movie/providers/ml-prediction-provider";

type ClassifyMoviesUseCaseResponse = {
    training: MlTrainingMetrics;
    predicted: number;
};

/**
 * Treina o modelo com os filmes rotulados e gera predições para todo o
 * catálogo, persistindo a probabilidade e o rótulo previsto (quando ausente).
 */
@injectable()
export class ClassifyMoviesUseCase {
    constructor(
        @inject("MovieRepository")
        private movieRepository: MovieRepository,
        @inject("MlPredictionProvider")
        private mlProvider: MlPredictionProvider
    ) {}

    async execute(): Promise<ClassifyMoviesUseCaseResponse> {
        const labeled = await this.movieRepository.findLabeled();

        if (labeled.length < 10) {
            throw new UseCaseError(
                "Dados rotulados insuficientes para treinar (rode o ETL antes).",
                HttpStatusCode.UNPROCESSABLE_ENTITY
            );
        }

        const training = await this.mlProvider.train(labeled);

        const allMovies = await this.movieRepository.findMany();
        const predictions = await this.mlProvider.predict(allMovies);

        const predictionByTitle = new Map(
            predictions.map((p) => [p.title.toLowerCase(), p])
        );

        let predicted = 0;
        for (const movie of allMovies) {
            const prediction = predictionByTitle.get(movie.title.toLowerCase());
            if (!prediction) continue;

            movie.predictionScore = prediction.probability;
            if (movie.isWellRated === null) {
                movie.isWellRated = prediction.isWellRated;
            }
            await this.movieRepository.save(movie);
            predicted++;
        }

        return { training, predicted };
    }
}
