import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { env } from "@/config/env";
import { Movie } from "@/modules/catalog/domain/movie/entities/movie";
import { MovieSource } from "@/modules/catalog/domain/movie/enums/movie-source";
import { CsvMovieProvider } from "@/modules/catalog/domain/movie/providers/movie-source-provider";
import { MovieTransformService } from "@/modules/catalog/domain/movie/services/movie-transform-service";
import { parse } from "csv-parse/sync";
import { injectable } from "tsyringe";

interface NetflixCsvRow {
    Title: string;
    Genre: string;
    Premiere: string;
    Runtime: string;
    "IMDB Score": string;
    Language: string;
}

/**
 * Fonte 1 (método CSV): lê o arquivo `NetflixOriginals.csv` (Kaggle)
 * e normaliza cada linha em uma entidade `Movie`.
 */
@injectable()
export class CsvNetflixProvider extends CsvMovieProvider {
    async extract(): Promise<Movie[]> {
        const csvPath = resolve(process.cwd(), env.NETFLIX_CSV_PATH);
        const content = await readFile(csvPath, "utf-8");

        const rows = parse(content, {
            columns: true,
            skip_empty_lines: true,
            trim: true,
        }) as NetflixCsvRow[];

        return rows
            .filter((row) => row.Title)
            .map((row) => {
                const imdbScore = this.toNumber(row["IMDB Score"]);

                return Movie.create({
                    title: row.Title,
                    genre: row.Genre || null,
                    language: MovieTransformService.primaryLanguage(
                        row.Language
                    ),
                    releaseYear: MovieTransformService.parseYear(row.Premiere),
                    runtime: this.toNumber(row.Runtime),
                    imdbScore,
                    sources: [MovieSource.NETFLIX_CSV],
                    isWellRated:
                        MovieTransformService.labelWellRated(imdbScore),
                });
            });
    }

    private toNumber(raw: string | undefined): number | null {
        if (!raw) return null;
        const value = Number(raw.replace(",", "."));
        return Number.isFinite(value) ? value : null;
    }
}
