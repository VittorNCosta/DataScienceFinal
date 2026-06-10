import { inject, injectable } from "tsyringe";

import type { Movie } from "@/modules/catalog/domain/movie/entities/movie";
import type {
    CsvMovieProvider,
    ImdbMovieProvider,
    TmdbMovieProvider,
} from "@/modules/catalog/domain/movie/providers/movie-source-provider";

type ExtractMoviesUseCaseResponse = {
    movies: Movie[];
    counts: { csv: number; tmdb: number; imdb: number };
    errors: string[];
};

/**
 * Etapa "Extract" do ETL: roda as 3 fontes (CSV, TMDB API, IMDB web).
 * Falhas em uma fonte (ex.: scraping bloqueado) não abortam o pipeline —
 * são registradas em `errors` e a extração segue com as demais.
 */
@injectable()
export class ExtractMoviesUseCase {
    constructor(
        @inject("CsvMovieProvider")
        private csvProvider: CsvMovieProvider,
        @inject("TmdbMovieProvider")
        private tmdbProvider: TmdbMovieProvider,
        @inject("ImdbMovieProvider")
        private imdbProvider: ImdbMovieProvider
    ) {}

    async execute(): Promise<ExtractMoviesUseCaseResponse> {
        const errors: string[] = [];

        const csv = await this.safeExtract("CSV", () =>
            this.csvProvider.extract()
        ).catch((message: string) => {
            errors.push(message);
            return [] as Movie[];
        });

        const tmdb = await this.safeExtract("TMDB", () =>
            this.tmdbProvider.extract()
        ).catch((message: string) => {
            errors.push(message);
            return [] as Movie[];
        });

        const imdb = await this.safeExtract("IMDB", () =>
            this.imdbProvider.extract()
        ).catch((message: string) => {
            errors.push(message);
            return [] as Movie[];
        });

        return {
            movies: [...csv, ...tmdb, ...imdb],
            counts: { csv: csv.length, tmdb: tmdb.length, imdb: imdb.length },
            errors,
        };
    }

    private async safeExtract(
        label: string,
        fn: () => Promise<Movie[]>
    ): Promise<Movie[]> {
        try {
            return await fn();
        } catch (error) {
            const reason =
                error instanceof Error ? error.message : String(error);
            throw `Fonte ${label} falhou: ${reason}`;
        }
    }
}
