import HttpStatusCode from "@/core/enums/http-status-code";
import { RunEtlUseCase } from "@/modules/catalog/application/movie/use-cases/run-etl/run-etl-use-case";
import type { FastifyReply, FastifyRequest } from "fastify";
import { container } from "tsyringe";

export class RunEtlController {
    async handle(_request: FastifyRequest, reply: FastifyReply) {
        const runEtl = container.resolve(RunEtlUseCase);
        const result = await runEtl.execute();
        return reply.status(HttpStatusCode.OK).send(result);
    }
}
