import type { Movie } from "@/modules/catalog/domain/movie/entities/movie";

/** Formata a entidade `Movie` para a resposta HTTP (JSON do cliente). */
export class MoviePresenter {
    static toHTTP(movie: Movie) {
        return {
            id: movie.id,
            title: movie.title,
            genre: movie.genre,
            language: movie.language,
            releaseYear: movie.releaseYear,
            runtime: movie.runtime,
            imdbScore: movie.imdbScore,
            tmdbScore: movie.tmdbScore,
            voteCount: movie.voteCount,
            sources: movie.sources,
            isWellRated: movie.isWellRated,
            predictionScore: movie.predictionScore,
        };
    }
}
