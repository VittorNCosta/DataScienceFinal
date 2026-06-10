import type { Movie } from "../entities/movie";
import type { MovieStats } from "../repositories/movie-repository";

export interface MovieReportData {
    stats: MovieStats;
    topMovies: Movie[];
}

/** Contrato para geração de relatórios (ex.: PDF) da carga do ETL. */
export abstract class ReportProvider {
    abstract generatePdf(data: MovieReportData): Promise<Buffer>;
}
