import { Movie } from "@/modules/catalog/domain/movie/entities/movie";
import { MovieSource } from "@/modules/catalog/domain/movie/enums/movie-source";
import { ImdbMovieProvider } from "@/modules/catalog/domain/movie/providers/movie-source-provider";
import { MovieTransformService } from "@/modules/catalog/domain/movie/services/movie-transform-service";
import { injectable } from "tsyringe";

const IMDB_URL =
    "https://www.imdb.com/what-to-watch/fan-favorites/?ref_=watch_wchgd_tb";

/** Endpoint JSON de sugestões do IMDB (autocomplete) — não sofre o bloqueio
 * anti-bot das páginas HTML; cada item traz `rank` (MOVIEmeter de popularidade). */
const IMDB_SUGGESTION_URL = "https://v3.sg.media-imdb.com/suggestion/x";

/** Sementes de busca para coletar títulos populares no fallback de sugestões.
 * Cada consulta devolve os títulos mais bem ranqueados que casam com o termo;
 * a união ordenada por `rank` aproxima a lista de "fan favorites" do IMDB. */
const SUGGESTION_SEEDS = [
    "the",
    "man",
    "love",
    "war",
    "life",
    "world",
    "dark",
    "last",
    "day",
    "night",
];

const MAX_SUGGESTION_TITLES = 60;

const USER_AGENT =
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
    "(KHTML, like Gecko) Chrome/124.0 Safari/537.36";

/** Item relevante extraído do JSON-LD / __NEXT_DATA__ embutido na página. */
interface ImdbTitleNode {
    titleText?: { text?: string };
    ratingsSummary?: { aggregateRating?: number; voteCount?: number };
    releaseYear?: { year?: number };
    runtime?: { seconds?: number };
    titleGenres?: { genres?: { genre?: { text?: string } }[] };
}

/** Item do endpoint de sugestões (`d[]`). */
interface ImdbSuggestionItem {
    id?: string;
    l?: string;
    q?: string;
    qid?: string;
    y?: number;
    rank?: number;
}

interface ImdbSuggestionResponse {
    d?: ImdbSuggestionItem[];
}

/**
 * Fonte 3 (método Web): obtém títulos "fan favorites" do IMDB.
 *
 * Estratégia em dois passos, pois o IMDB protege as páginas HTML com anti-bot
 * (responde HTTP 202 sem corpo para IPs de datacenter):
 *  1. Tenta a página oficial de Fan Favorites e lê o bloco `__NEXT_DATA__`
 *     (funciona em redes não bloqueadas e traz nota/gênero/duração).
 *  2. Se a página vier vazia/bloqueada, cai no endpoint JSON de sugestões do
 *     IMDB (não bloqueado), montando a lista por popularidade (`rank`).
 *
 * Só lança erro se ambos falharem; o ETL captura sem abortar as outras fontes.
 */
@injectable()
export class ImdbWebProvider extends ImdbMovieProvider {
    async extract(): Promise<Movie[]> {
        const fromPage = await this.extractFromFanFavoritesPage();
        if (fromPage.length > 0) return fromPage;

        const fromSuggestions = await this.extractFromSuggestionApi();
        if (fromSuggestions.length > 0) return fromSuggestions;

        throw new Error(
            "Nenhum título encontrado no IMDB (página anti-bot e sugestões vazias)"
        );
    }

    /** Passo 1: página HTML oficial de Fan Favorites. */
    private async extractFromFanFavoritesPage(): Promise<Movie[]> {
        let html: string;
        try {
            html = await this.fetchHtml(IMDB_URL);
        } catch {
            return [];
        }

        const nodes = this.extractTitleNodes(html);
        return nodes.map((node) => {
            const imdbScore = node.ratingsSummary?.aggregateRating ?? null;

            return Movie.create({
                title: node.titleText?.text ?? "Desconhecido",
                genre: node.titleGenres?.genres?.[0]?.genre?.text ?? null,
                releaseYear: node.releaseYear?.year ?? null,
                runtime: node.runtime?.seconds
                    ? Math.round(node.runtime.seconds / 60)
                    : null,
                imdbScore,
                voteCount: node.ratingsSummary?.voteCount ?? null,
                sources: [MovieSource.IMDB_WEB],
                isWellRated: MovieTransformService.labelWellRated(imdbScore),
            });
        });
    }

    /** Passo 2: endpoint JSON de sugestões (fallback resiliente a bloqueio). */
    private async extractFromSuggestionApi(): Promise<Movie[]> {
        const byId = new Map<string, ImdbSuggestionItem>();

        for (const seed of SUGGESTION_SEEDS) {
            const items = await this.fetchSuggestions(seed);
            for (const item of items) {
                if (!item.id || !item.l) continue;
                if (!this.isFeatureFilm(item)) continue;
                if (!byId.has(item.id)) byId.set(item.id, item);
            }
        }

        return [...byId.values()]
            .sort((a, b) => (a.rank ?? Infinity) - (b.rank ?? Infinity))
            .slice(0, MAX_SUGGESTION_TITLES)
            .map((item) =>
                Movie.create({
                    title: item.l ?? "Desconhecido",
                    releaseYear: item.y ?? null,
                    sources: [MovieSource.IMDB_WEB],
                })
            );
    }

    private isFeatureFilm(item: ImdbSuggestionItem): boolean {
        return item.q === "feature" || item.qid === "movie";
    }

    private async fetchSuggestions(
        seed: string
    ): Promise<ImdbSuggestionItem[]> {
        const url = `${IMDB_SUGGESTION_URL}/${encodeURIComponent(seed)}.json`;
        try {
            const response = await fetch(url, {
                headers: { "User-Agent": USER_AGENT },
            });
            if (!response.ok) return [];
            const data = (await response.json()) as ImdbSuggestionResponse;
            return data.d ?? [];
        } catch {
            return [];
        }
    }

    private async fetchHtml(url: string): Promise<string> {
        const response = await fetch(url, {
            headers: {
                "User-Agent": USER_AGENT,
                "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.8",
            },
        });

        if (!response.ok) {
            throw new Error(`IMDB respondeu ${response.status}`);
        }

        return response.text();
    }

    /** Procura recursivamente nós que tenham `titleText` no JSON do Next.js. */
    private extractTitleNodes(html: string): ImdbTitleNode[] {
        const match = html.match(
            /<script id="__NEXT_DATA__" type="application\/json">(.+?)<\/script>/s
        );
        if (!match || !match[1]) return [];

        let json: unknown;
        try {
            json = JSON.parse(match[1]);
        } catch {
            return [];
        }

        const found: ImdbTitleNode[] = [];
        const seen = new Set<string>();

        const walk = (value: unknown): void => {
            if (Array.isArray(value)) {
                value.forEach(walk);
                return;
            }
            if (value && typeof value === "object") {
                const node = value as ImdbTitleNode & Record<string, unknown>;
                const text = node.titleText?.text;
                if (text && !seen.has(text)) {
                    seen.add(text);
                    found.push(node);
                }
                Object.values(value).forEach(walk);
            }
        };

        walk(json);
        return found;
    }
}
