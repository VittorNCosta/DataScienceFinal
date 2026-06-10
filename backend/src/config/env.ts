import "dotenv/config";

import { z } from "zod";

const envSchema = z.object({
    PORT: z.coerce.number().default(3333),
    TMDB_API_KEY: z.string().min(1, "TMDB_API_KEY é obrigatória"),
    MONGO_URI: z.string().min(1, "MONGO_URI é obrigatória"),
    ML_SERVICE_URL: z.string().url().default("http://127.0.0.1:8000"),
    NETFLIX_CSV_PATH: z.string().default("../data/NetflixOriginals.csv"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
    console.error(
        "❌ Variáveis de ambiente inválidas:",
        parsed.error.format()
    );
    throw new Error("Falha ao validar variáveis de ambiente (.env)");
}

export const env = parsed.data;
