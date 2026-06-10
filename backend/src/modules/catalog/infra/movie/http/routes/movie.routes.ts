import type { FastifyInstance } from "fastify";

import { ClassifyMoviesController } from "../../controllers/classify/classify-movies.controller";
import { ExportPdfController } from "../../controllers/export-pdf/export-pdf.controller";
import { ListMoviesController } from "../../controllers/list/list-movies.controller";
import { RunEtlController } from "../../controllers/run-etl/run-etl.controller";
import { GetMovieStatsController } from "../../controllers/stats/get-movie-stats.controller";

export async function movieRoutes(app: FastifyInstance) {
    const runEtlController = new RunEtlController();
    const classifyMoviesController = new ClassifyMoviesController();
    const listMoviesController = new ListMoviesController();
    const getMovieStatsController = new GetMovieStatsController();
    const exportPdfController = new ExportPdfController();

    app.post("/etl/run", runEtlController.handle);
    app.post("/etl/classify", classifyMoviesController.handle);
    app.get("/movies", listMoviesController.handle);
    app.get("/movies/stats", getMovieStatsController.handle);
    app.get("/movies/export/pdf", exportPdfController.handle);
}
