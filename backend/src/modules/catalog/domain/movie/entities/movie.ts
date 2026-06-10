import type { Optional } from "@/core/types/optional";

import { MovieSource } from "../enums/movie-source";

export interface MovieProps {
    id?: string;
    title: string;
    genre: string | null;
    language: string | null;
    /** Ano de lançamento (extraído da data de estreia). */
    releaseYear: number | null;
    /** Duração em minutos. */
    runtime: number | null;
    /** Nota IMDB (0–10), quando disponível. */
    imdbScore: number | null;
    /** Nota TMDB (0–10), quando disponível. */
    tmdbScore: number | null;
    /** Número de votos (TMDB), usado como feature/popularidade. */
    voteCount: number | null;
    /** Fonte(s) de extração que originaram este registro. */
    sources: MovieSource[];
    /**
     * Rótulo alvo do ML: `true` se "bem avaliado".
     * `null` enquanto não classificado/definido.
     */
    isWellRated: boolean | null;
    /** Probabilidade prevista pelo modelo (0–1), quando houver predição. */
    predictionScore: number | null;
    createdAt: Date;
    updatedAt: Date;
}

export class Movie {
    id?: string;
    title: string;
    genre: string | null;
    language: string | null;
    releaseYear: number | null;
    runtime: number | null;
    imdbScore: number | null;
    tmdbScore: number | null;
    voteCount: number | null;
    sources: MovieSource[];
    isWellRated: boolean | null;
    predictionScore: number | null;
    createdAt: Date;
    updatedAt: Date;

    private constructor(props: MovieProps) {
        this.id = props.id;
        this.title = props.title;
        this.genre = props.genre;
        this.language = props.language;
        this.releaseYear = props.releaseYear;
        this.runtime = props.runtime;
        this.imdbScore = props.imdbScore;
        this.tmdbScore = props.tmdbScore;
        this.voteCount = props.voteCount;
        this.sources = props.sources;
        this.isWellRated = props.isWellRated;
        this.predictionScore = props.predictionScore;
        this.createdAt = props.createdAt;
        this.updatedAt = props.updatedAt;
    }

    static create(
        props: Optional<
            MovieProps,
            | "id"
            | "genre"
            | "language"
            | "releaseYear"
            | "runtime"
            | "imdbScore"
            | "tmdbScore"
            | "voteCount"
            | "sources"
            | "isWellRated"
            | "predictionScore"
            | "createdAt"
            | "updatedAt"
        >
    ): Movie {
        return new Movie({
            ...props,
            genre: props.genre ?? null,
            language: props.language ?? null,
            releaseYear: props.releaseYear ?? null,
            runtime: props.runtime ?? null,
            imdbScore: props.imdbScore ?? null,
            tmdbScore: props.tmdbScore ?? null,
            voteCount: props.voteCount ?? null,
            sources: props.sources ?? [],
            isWellRated: props.isWellRated ?? null,
            predictionScore: props.predictionScore ?? null,
            createdAt: props.createdAt ?? new Date(),
            updatedAt: props.updatedAt ?? new Date(),
        });
    }
}
