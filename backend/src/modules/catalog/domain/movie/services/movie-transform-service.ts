import { Movie } from "../entities/movie";

/** Nota IMDB mínima para um filme ser considerado "bem avaliado". */
export const WELL_RATED_THRESHOLD = 6.0;

const MONTHS: Record<string, number> = {
    january: 1,
    february: 2,
    march: 3,
    april: 4,
    may: 5,
    june: 6,
    july: 7,
    august: 8,
    september: 9,
    october: 10,
    november: 11,
    december: 12,
};

/**
 * Serviço de domínio com as regras puras de transformação/limpeza
 * aplicadas aos filmes durante a etapa "Transform" do ETL.
 */
export const MovieTransformService = {
    /** Extrai o ano de uma data textual ("August 5, 2019") ou ISO. */
    parseYear(raw: string | null | undefined): number | null {
        if (!raw) return null;
        const isoMatch = raw.match(/\b(19|20)\d{2}\b/);
        return isoMatch ? Number(isoMatch[0]) : null;
    },

    /** Converte "August 5, 2019" em ano/mês quando possível (mês opcional). */
    parseMonth(raw: string | null | undefined): number | null {
        if (!raw) return null;
        const monthName = raw.trim().toLowerCase().split(/[\s,]+/)[0];
        return monthName && monthName in MONTHS
            ? (MONTHS[monthName] ?? null)
            : null;
    },

    /** Normaliza idioma pegando o primeiro quando há vários ("English/Japanese"). */
    primaryLanguage(raw: string | null | undefined): string | null {
        if (!raw) return null;
        const first = raw.split(/[\/,]/)[0]?.trim();
        return first ? first : null;
    },

    /** Rótulo alvo do ML: bem avaliado se nota IMDB >= limiar. */
    labelWellRated(imdbScore: number | null): boolean | null {
        if (imdbScore === null) return null;
        return imdbScore >= WELL_RATED_THRESHOLD;
    },

    /**
     * Faz o merge de filmes vindos de várias fontes, deduplicando por título
     * (case-insensitive) e consolidando campos/fontes. Reaplica o rótulo.
     */
    mergeAndDeduplicate(movies: Movie[]): Movie[] {
        const byTitle = new Map<string, Movie>();

        for (const movie of movies) {
            const key = movie.title.trim().toLowerCase();
            const existing = byTitle.get(key);

            if (!existing) {
                byTitle.set(key, movie);
                continue;
            }

            const merged = Movie.create({
                title: existing.title,
                genre: existing.genre ?? movie.genre,
                language: existing.language ?? movie.language,
                releaseYear: existing.releaseYear ?? movie.releaseYear,
                runtime: existing.runtime ?? movie.runtime,
                imdbScore: existing.imdbScore ?? movie.imdbScore,
                tmdbScore: existing.tmdbScore ?? movie.tmdbScore,
                voteCount: existing.voteCount ?? movie.voteCount,
                sources: Array.from(
                    new Set([...existing.sources, ...movie.sources])
                ),
                createdAt: existing.createdAt,
            });

            merged.isWellRated = this.labelWellRated(merged.imdbScore);
            byTitle.set(key, merged);
        }

        return Array.from(byTitle.values());
    },
};
