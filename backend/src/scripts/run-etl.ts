import "reflect-metadata";
import "@/infra/providers";

import {
    connectMongo,
    disconnectMongo,
} from "@/infra/database/mongo/mongo-connection";
import { RunEtlUseCase } from "@/modules/catalog/application/movie/use-cases/run-etl/run-etl-use-case";
import { container } from "tsyringe";

/** Executa o pipeline ETL completo via linha de comando: `bun run etl`. */
async function main() {
    console.log("⏳ Iniciando pipeline ETL...");
    await connectMongo();

    const runEtl = container.resolve(RunEtlUseCase);
    const result = await runEtl.execute();

    console.log("✅ ETL concluído:");
    console.log(`   Extraídos -> CSV: ${result.extracted.csv}, TMDB: ${result.extracted.tmdb}, IMDB: ${result.extracted.imdb}`);
    console.log(`   Duplicados removidos: ${result.removedDuplicates}`);
    console.log(`   Persistidos no MongoDB: ${result.persisted}`);
    if (result.errors.length > 0) {
        console.warn("   ⚠️ Avisos de fontes:", result.errors);
    }

    await disconnectMongo();
    process.exit(0);
}

main().catch((error) => {
    console.error("❌ Falha no ETL:", error);
    process.exit(1);
});
