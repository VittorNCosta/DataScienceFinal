import HttpStatusCode from "@/core/enums/http-status-code";
import { ClassifyMoviesUseCase } from "@/modules/catalog/application/movie/use-cases/classify/classify-movies-use-case";
import type { FastifyReply, FastifyRequest } from "fastify";
import { container } from "tsyringe";

export class ClassifyMoviesController {
    async handle(_request: FastifyRequest, reply: FastifyReply) {
        const classifyMovies = container.resolve(ClassifyMoviesUseCase);
        const result = await classifyMovies.execute();
        return reply.status(HttpStatusCode.OK).send(result);
    }
}
