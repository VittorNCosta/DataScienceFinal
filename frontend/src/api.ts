/** Cliente da API do backend. As chamadas passam pelo proxy `/api` do Vite. */
const BASE = "/api";

export interface Movie {
    id?: string;
    title: string;
    genre: string | null;
    language: string | null;
    releaseYear: number | null;
    runtime: number | null;
    imdbScore: number | null;
    tmdbScore: number | null;
    voteCount: number | null;
    sources: string[];
    isWellRated: boolean | null;
    predictionScore: number | null;
}

export interface MovieStats {
    total: number;
    wellRated: number;
    notWellRated: number;
    unclassified: number;
    averageImdbScore: number | null;
    byGenre: { genre: string; count: number }[];
}

export interface EtlResult {
    extracted: { csv: number; tmdb: number; imdb: number };
    removedDuplicates: number;
    persisted: number;
    errors: string[];
}

export interface ClassifyResult {
    training: {
        samples: number;
        trainSize: number;
        testSize: number;
        metrics: {
            accuracy: number;
            precision: number;
            recall: number;
            f1: number;
        };
    };
    predicted: number;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${BASE}${path}`, init);
    if (!response.ok) {
        const body = await response.text();
        throw new Error(`${response.status}: ${body}`);
    }
    return (await response.json()) as T;
}

export const api = {
    runEtl: () => request<EtlResult>("/etl/run", { method: "POST" }),
    classify: () =>
        request<ClassifyResult>("/etl/classify", { method: "POST" }),
    getStats: () => request<MovieStats>("/movies/stats"),
    listMovies: (filters?: { genre?: string; isWellRated?: boolean }) => {
        const params = new URLSearchParams();
        if (filters?.genre) params.set("genre", filters.genre);
        if (filters?.isWellRated !== undefined)
            params.set("isWellRated", String(filters.isWellRated));
        const query = params.toString();
        return request<{ movies: Movie[]; count: number }>(
            `/movies${query ? `?${query}` : ""}`
        );
    },
    exportPdfUrl: () => `${BASE}/movies/export/pdf`,
};
