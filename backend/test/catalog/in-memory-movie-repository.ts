import type { Movie } from "@/modules/catalog/domain/movie/entities/movie";
import {
    MovieRepository,
    MovieStats,
} from "@/modules/catalog/domain/movie/repositories/movie-repository";

/** Implementação em memória do repositório, usada nos testes unitários. */
export class InMemoryMovieRepository extends MovieRepository {
    public items: Movie[] = [];

    async upsertMany(movies: Movie[]): Promise<number> {
        for (const movie of movies) {
            const index = this.items.findIndex(
                (m) => m.title.toLowerCase() === movie.title.toLowerCase()
            );
            if (index >= 0) this.items[index] = movie;
            else this.items.push(movie);
        }
        return movies.length;
    }

    async findByTitle(title: Movie["title"]): Promise<Movie | null> {
        return (
            this.items.find(
                (m) => m.title.toLowerCase() === title.toLowerCase()
            ) ?? null
        );
    }

    async findMany(filters?: {
        genre?: string;
        isWellRated?: boolean;
    }): Promise<Movie[]> {
        return this.items.filter((m) => {
            if (filters?.genre && m.genre !== filters.genre) return false;
            if (
                filters?.isWellRated !== undefined &&
                m.isWellRated !== filters.isWellRated
            )
                return false;
            return true;
        });
    }

    async findLabeled(): Promise<Movie[]> {
        return this.items.filter((m) => m.isWellRated !== null);
    }

    async save(movie: Movie): Promise<Movie> {
        await this.upsertMany([movie]);
        return movie;
    }

    async stats(): Promise<MovieStats> {
        const labeled = this.items.filter((m) => m.imdbScore !== null);
        const avg =
            labeled.length > 0
                ? labeled.reduce((s, m) => s + (m.imdbScore ?? 0), 0) /
                  labeled.length
                : null;

        return {
            total: this.items.length,
            wellRated: this.items.filter((m) => m.isWellRated === true).length,
            notWellRated: this.items.filter((m) => m.isWellRated === false)
                .length,
            unclassified: this.items.filter((m) => m.isWellRated === null)
                .length,
            averageImdbScore: avg,
            byGenre: [],
        };
    }

    async clear(): Promise<void> {
        this.items = [];
    }
}
