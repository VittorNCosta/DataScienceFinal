import { env } from "@/config/env";
import dns from "node:dns";
import mongoose from "mongoose";

// O driver resolve os registros SRV/TXT do Atlas via c-ares (não pelo resolver
// do SO). Em redes Wi-Fi corporativas cujo DNS recusa consultas SRV, isso gera
// "querySrv ECONNREFUSED". Forçamos um DNS público para essa resolução.
dns.setServers(["8.8.8.8", "8.8.4.4"]);

let connected = false;

/** Conecta ao MongoDB Atlas (idempotente). */
export async function connectMongo(): Promise<void> {
    if (connected) return;
    await mongoose.connect(env.MONGO_URI);
    connected = true;
    console.log("✅ MongoDB conectado");
}

export async function disconnectMongo(): Promise<void> {
    if (!connected) return;
    await mongoose.disconnect();
    connected = false;
}
