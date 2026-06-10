import { MovieRepository } from "@/modules/catalog/domain/movie/repositories/movie-repository";
import { inject, injectable } from "tsyringe";

import type { Movie } from "@/modules/catalog/domain/movie/entities/movie";

interface ListMoviesUseCaseRequest {
    genre?: string;
    isWellRated?: boolean;
}

type ListMoviesUseCaseResponse = { movies: Movie[] };

@injectable()
export class ListMoviesUseCase {
    constructor(
        @inject("MovieRepository")
        private movieRepository: MovieRepository
    ) {}

    async execute(
        request: ListMoviesUseCaseRequest = {}
    ): Promise<ListMoviesUseCaseResponse> {
        const movies = await this.movieRepository.findMany(request);
        return { movies };
    }
}
