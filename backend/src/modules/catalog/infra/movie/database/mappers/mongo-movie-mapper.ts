import { Movie } from "@/modules/catalog/domain/movie/entities/movie";

import type { MovieDocument } from "../schemas/movie.schema";

export class MongoMovieMapper {
    static toDomain(raw: MovieDocument): Movie {
        return Movie.create({
            id: raw._id?.toString(),
            title: raw.title,
            genre: raw.genre,
            language: raw.language,
            releaseYear: raw.release_year,
            runtime: raw.runtime,
            imdbScore: raw.imdb_score,
            tmdbScore: raw.tmdb_score,
            voteCount: raw.vote_count,
            sources: raw.sources,
            isWellRated: raw.is_well_rated,
            predictionScore: raw.prediction_score,
            createdAt: raw.created_at,
            updatedAt: raw.updated_at,
        });
    }

    static toPersistency(movie: Movie): Omit<MovieDocument, "_id"> {
        return {
            title: movie.title,
            genre: movie.genre,
            language: movie.language,
            release_year: movie.releaseYear,
            runtime: movie.runtime,
            imdb_score: movie.imdbScore,
            tmdb_score: movie.tmdbScore,
            vote_count: movie.voteCount,
            sources: movie.sources,
            is_well_rated: movie.isWellRated,
            prediction_score: movie.predictionScore,
            created_at: movie.createdAt,
            updated_at: movie.updatedAt,
        };
    }
}
