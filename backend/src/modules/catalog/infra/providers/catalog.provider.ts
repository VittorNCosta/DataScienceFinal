import { MovieRepository } from "@/modules/catalog/domain/movie/repositories/movie-repository";
import { container } from "tsyringe";

import { MongoMovieRepository } from "../movie/database/repositories/mongo-movie-repository";
import { CsvNetflixProvider } from "../movie/providers/csv-netflix-provider";
import { HttpMlProvider } from "../movie/providers/http-ml-provider";
import { ImdbWebProvider } from "../movie/providers/imdb-web-provider";
import { PdfKitReportProvider } from "../movie/providers/pdfkit-report-provider";
import { TmdbApiProvider } from "../movie/providers/tmdb-api-provider";

container.registerSingleton<MovieRepository>(
    "MovieRepository",
    MongoMovieRepository
);

container.registerSingleton("CsvMovieProvider", CsvNetflixProvider);
container.registerSingleton("TmdbMovieProvider", TmdbApiProvider);
container.registerSingleton("ImdbMovieProvider", ImdbWebProvider);
container.registerSingleton("MlPredictionProvider", HttpMlProvider);
container.registerSingleton("ReportProvider", PdfKitReportProvider);
