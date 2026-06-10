import { MovieRepository } from "@/modules/catalog/domain/movie/repositories/movie-repository";
import { inject, injectable } from "tsyringe";

import { ExtractMoviesUseCase } from "../extract/extract-movies-use-case";
import { TransformMoviesUseCase } from "../transform/transform-movies-use-case";

type RunEtlUseCaseResponse = {
    extracted: { csv: number; tmdb: number; imdb: number };
    removedDuplicates: number;
    persisted: number;
    errors: string[];
};

/**
 * Orquestra o ciclo ETL completo: Extract → Transform → Load (MongoDB).
 * É o ponto de entrada chamado pelo script `run-etl` e pelo endpoint HTTP.
 */
@injectable()
export class RunEtlUseCase {
    constructor(
        @inject(ExtractMoviesUseCase)
        private extractMovies: ExtractMoviesUseCase,
        @inject(TransformMoviesUseCase)
        private transformMovies: TransformMoviesUseCase,
        @inject("MovieRepository")
        private movieRepository: MovieRepository
    ) {}

    async execute(): Promise<RunEtlUseCaseResponse> {
        const extraction = await this.extractMovies.execute();

        const transformation = await this.transformMovies.execute({
            movies: extraction.movies,
        });

        const persisted = await this.movieRepository.upsertMany(
            transformation.movies
        );

        return {
            extracted: extraction.counts,
            removedDuplicates: transformation.removedDuplicates,
            persisted,
            errors: extraction.errors,
        };
    }
}
