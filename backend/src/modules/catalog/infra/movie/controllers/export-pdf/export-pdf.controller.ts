import HttpStatusCode from "@/core/enums/http-status-code";
import { ExportPdfUseCase } from "@/modules/catalog/application/movie/use-cases/export-pdf/export-pdf-use-case";
import type { FastifyReply, FastifyRequest } from "fastify";
import { container } from "tsyringe";

export class ExportPdfController {
    async handle(_request: FastifyRequest, reply: FastifyReply) {
        const exportPdf = container.resolve(ExportPdfUseCase);
        const { pdf } = await exportPdf.execute();

        return reply
            .status(HttpStatusCode.OK)
            .header("Content-Type", "application/pdf")
            .header(
                "Content-Disposition",
                'attachment; filename="relatorio-filmes.pdf"'
            )
            .send(pdf);
    }
}
