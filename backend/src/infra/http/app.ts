import HttpStatusCode from "@/core/enums/http-status-code";
import { UseCaseError } from "@/core/errors/use-case-error";
import { movieRoutes } from "@/modules/catalog/infra/movie/http/routes/movie.routes";
import cors from "@fastify/cors";
import Fastify, { type FastifyInstance } from "fastify";

export async function buildApp(): Promise<FastifyInstance> {
    const app = Fastify({ logger: true });

    await app.register(cors, { origin: true });

    app.setErrorHandler((error, _request, reply) => {
        if (error instanceof UseCaseError) {
            return reply
                .status(error.statusCode)
                .send({ message: error.message });
        }

        app.log.error(error);
        return reply
            .status(HttpStatusCode.INTERNAL_SERVER_ERROR)
            .send({ message: "Erro interno no servidor" });
    });

    app.get("/health", async () => ({ status: "ok" }));

    await app.register(movieRoutes);

    return app;
}
