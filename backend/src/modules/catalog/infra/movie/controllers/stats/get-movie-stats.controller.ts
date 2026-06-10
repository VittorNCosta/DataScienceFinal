import HttpStatusCode from "@/core/enums/http-status-code";
import { GetMovieStatsUseCase } from "@/modules/catalog/application/movie/use-cases/stats/get-movie-stats-use-case";
import type { FastifyReply, FastifyRequest } from "fastify";
import { container } from "tsyringe";

export class GetMovieStatsController {
    async handle(_request: FastifyRequest, reply: FastifyReply) {
        const getStats = container.resolve(GetMovieStatsUseCase);
        const stats = await getStats.execute();
        return reply.status(HttpStatusCode.OK).send(stats);
    }
}
