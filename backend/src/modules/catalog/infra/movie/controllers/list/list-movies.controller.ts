import HttpStatusCode from "@/core/enums/http-status-code";
import { zodValidationSchema } from "@/infra/http/utils/zod/zod-validation-schema";
import { ListMoviesUseCase } from "@/modules/catalog/application/movie/use-cases/list/list-movies-use-case";
import type { FastifyReply, FastifyRequest } from "fastify";
import { container } from "tsyringe";

import { MoviePresenter } from "../../presenter/movie-presenter";
import { listMoviesQuerySchema } from "./list-movies.schema";

export class ListMoviesController {
    async handle(request: FastifyRequest, reply: FastifyReply) {
        const { genre, isWellRated } = zodValidationSchema(
            listMoviesQuerySchema,
            request.query
        );

        const listMovies = container.resolve(ListMoviesUseCase);
        const { movies } = await listMovies.execute({ genre, isWellRated });

        return reply.status(HttpStatusCode.OK).send({
            movies: movies.map(MoviePresenter.toHTTP),
            count: movies.length,
        });
    }
}
