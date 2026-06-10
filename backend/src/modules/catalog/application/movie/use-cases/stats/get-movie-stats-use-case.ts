import {
    MovieRepository,
    MovieStats,
} from "@/modules/catalog/domain/movie/repositories/movie-repository";
import { inject, injectable } from "tsyringe";

type GetMovieStatsUseCaseResponse = MovieStats;

@injectable()
export class GetMovieStatsUseCase {
    constructor(
        @inject("MovieRepository")
        private movieRepository: MovieRepository
    ) {}

    async execute(): Promise<GetMovieStatsUseCaseResponse> {
        return this.movieRepository.stats();
    }
}
