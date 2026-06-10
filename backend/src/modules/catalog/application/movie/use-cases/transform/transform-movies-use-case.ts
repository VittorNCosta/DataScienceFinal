import { MovieTransformService } from "@/modules/catalog/domain/movie/services/movie-transform-service";
import { injectable } from "tsyringe";

import type { Movie } from "@/modules/catalog/domain/movie/entities/movie";

interface TransformMoviesUseCaseRequest {
    movies: Movie[];
}

type TransformMoviesUseCaseResponse = {
    movies: Movie[];
    removedDuplicates: number;
};

/**
 * Etapa "Transform" do ETL: deduplica por título e consolida as fontes,
 * reaplicando o rótulo "bem avaliado". Lógica pura delegada ao domínio.
 */
@injectable()
export class TransformMoviesUseCase {
    async execute({
        movies,
    }: TransformMoviesUseCaseRequest): Promise<TransformMoviesUseCaseResponse> {
        const deduplicated = MovieTransformService.mergeAndDeduplicate(movies);

        return {
            movies: deduplicated,
            removedDuplicates: movies.length - deduplicated.length,
        };
    }
}
