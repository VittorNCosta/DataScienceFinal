import type { Movie } from "../entities/movie";

export interface MovieStats {
    total: number;
    wellRated: number;
    notWellRated: number;
    unclassified: number;
    averageImdbScore: number | null;
    byGenre: { genre: string; count: number }[];
}

export abstract class MovieRepository {
    /** Insere/atualiza em lote (upsert por título) — usado pela carga do ETL. */
    abstract upsertMany(movies: Movie[]): Promise<number>;

    abstract findByTitle(title: Movie["title"]): Promise<Movie | null>;

    abstract findMany(filters?: {
        genre?: string;
        isWellRated?: boolean;
    }): Promise<Movie[]>;

    /** Todos os filmes que já possuem rótulo (`isWellRated != null`) — dataset de treino. */
    abstract findLabeled(): Promise<Movie[]>;

    abstract save(movie: Movie): Promise<Movie>;

    abstract stats(): Promise<MovieStats>;

    abstract clear(): Promise<void>;
}
