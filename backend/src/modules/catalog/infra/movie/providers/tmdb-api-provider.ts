import { env } from "@/config/env";
import { Movie } from "@/modules/catalog/domain/movie/entities/movie";
import { MovieSource } from "@/modules/catalog/domain/movie/enums/movie-source";
import { TmdbMovieProvider } from "@/modules/catalog/domain/movie/providers/movie-source-provider";
import { MovieTransformService } from "@/modules/catalog/domain/movie/services/movie-transform-service";
import { injectable } from "tsyringe";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const PAGES_TO_FETCH = 5;

interface TmdbMovie {
    title: string;
    original_language: string;
    release_date: string;
    vote_average: number;
    vote_count: number;
    genre_ids: number[];
}

interface TmdbListResponse {
    results: TmdbMovie[];
}

interface TmdbGenre {
    id: number;
    name: string;
}

/**
 * Fonte 2 (método API/HTTP): consome a API do TMDB (filmes mais bem votados)
 * e normaliza em entidades `Movie`. Usa `vote_average` como nota TMDB.
 */
@injectable()
export class TmdbApiProvider extends TmdbMovieProvider {
    async extract(): Promise<Movie[]> {
        const genres = await this.fetchGenres();
        const movies: Movie[] = [];

        for (let page = 1; page <= PAGES_TO_FETCH; page++) {
            const data = await this.request<TmdbListResponse>(
                `/movie/top_rated?language=pt-BR&page=${page}`
            );

            for (const item of data.results) {
                movies.push(
                    Movie.create({
                        title: item.title,
                        genre: this.primaryGenre(item.genre_ids, genres),
                        language: MovieTransformService.primaryLanguage(
                            item.original_language
                        ),
                        releaseYear: MovieTransformService.parseYear(
                            item.release_date
                        ),
                        tmdbScore: item.vote_average ?? null,
                        voteCount: item.vote_count ?? null,
                        sources: [MovieSource.TMDB_API],
                    })
                );
            }
        }

        return movies;
    }

    private async fetchGenres(): Promise<Map<number, string>> {
        const data = await this.request<{ genres: TmdbGenre[] }>(
            "/genre/movie/list?language=pt-BR"
        );
        return new Map(data.genres.map((g) => [g.id, g.name]));
    }

    private primaryGenre(
        ids: number[],
        genres: Map<number, string>
    ): string | null {
        const firstId = ids?.[0];
        if (firstId === undefined) return null;
        return genres.get(firstId) ?? null;
    }

    private async request<T>(path: string): Promise<T> {
        const separator = path.includes("?") ? "&" : "?";
        const url = `${TMDB_BASE_URL}${path}${separator}api_key=${env.TMDB_API_KEY}`;

        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(
                `TMDB respondeu ${response.status} para ${path.split("?")[0]}`
            );
        }

        return (await response.json()) as T;
    }
}
