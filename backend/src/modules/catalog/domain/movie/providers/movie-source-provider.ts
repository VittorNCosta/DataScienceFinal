import type { Movie } from "../entities/movie";

/**
 * Contrato genérico de uma fonte de extração de filmes.
 * Cada fonte (TMDB API, CSV Netflix, scraping IMDB) implementa `extract()`
 * devolvendo entidades `Movie` já normalizadas.
 */
export abstract class MovieSourceProvider {
    abstract extract(): Promise<Movie[]>;
}

/** Token DI para o extrator do CSV da Netflix. */
export abstract class CsvMovieProvider extends MovieSourceProvider {}

/** Token DI para o extrator da API do TMDB. */
export abstract class TmdbMovieProvider extends MovieSourceProvider {}

/** Token DI para o extrator (scraping) do IMDB. */
export abstract class ImdbMovieProvider extends MovieSourceProvider {}
