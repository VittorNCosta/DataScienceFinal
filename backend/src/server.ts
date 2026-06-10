import "reflect-metadata";
import "@/infra/providers";

import { env } from "@/config/env";
import { connectMongo } from "@/infra/database/mongo/mongo-connection";
import { buildApp } from "@/infra/http/app";

async function bootstrap() {
    await connectMongo();

    const app = await buildApp();

    await app.listen({ port: env.PORT, host: "0.0.0.0" });
    console.log(`🚀 Servidor rodando em http://localhost:${env.PORT}`);
}

bootstrap().catch((error) => {
    console.error("Falha ao iniciar o servidor:", error);
    process.exit(1);
});
