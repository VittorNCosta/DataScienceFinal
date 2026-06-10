import { ReportProvider } from "@/modules/catalog/domain/movie/providers/report-provider";
import { MovieRepository } from "@/modules/catalog/domain/movie/repositories/movie-repository";
import { inject, injectable } from "tsyringe";

type ExportPdfUseCaseResponse = { pdf: Buffer };

/**
 * Etapa de Carga (método PDF): monta os dados do relatório (estatísticas +
 * filmes mais bem avaliados) e delega a geração do PDF ao provider.
 */
@injectable()
export class ExportPdfUseCase {
    constructor(
        @inject("MovieRepository")
        private movieRepository: MovieRepository,
        @inject("ReportProvider")
        private reportProvider: ReportProvider
    ) {}

    async execute(): Promise<ExportPdfUseCaseResponse> {
        const stats = await this.movieRepository.stats();
        const movies = await this.movieRepository.findMany();

        const topMovies = movies
            .filter((m) => m.imdbScore !== null)
            .sort((a, b) => (b.imdbScore ?? 0) - (a.imdbScore ?? 0))
            .slice(0, 20);

        const pdf = await this.reportProvider.generatePdf({ stats, topMovies });
        return { pdf };
    }
}
