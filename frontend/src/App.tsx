import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Bar,
    BarChart,
    Cell,
    Legend,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

import { api, type ClassifyResult, type Movie, type MovieStats } from "./api";

const PIE_COLORS = ["#22c55e", "#ef4444", "#64748b"];

export function App() {
    const [stats, setStats] = useState<MovieStats | null>(null);
    const [movies, setMovies] = useState<Movie[]>([]);
    const [genreFilter, setGenreFilter] = useState<string>("");
    const [ratedFilter, setRatedFilter] = useState<string>("");
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [classifyResult, setClassifyResult] =
        useState<ClassifyResult | null>(null);

    const loadData = useCallback(async () => {
        setError(null);
        try {
            const [statsData, moviesData] = await Promise.all([
                api.getStats(),
                api.listMovies({
                    genre: genreFilter || undefined,
                    isWellRated:
                        ratedFilter === ""
                            ? undefined
                            : ratedFilter === "true",
                }),
            ]);
            setStats(statsData);
            setMovies(moviesData.movies);
        } catch (e) {
            setError((e as Error).message);
        }
    }, [genreFilter, ratedFilter]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    async function runAction(
        label: string,
        action: () => Promise<unknown>
    ): Promise<void> {
        setLoading(true);
        setError(null);
        setStatus(`${label}...`);
        try {
            await action();
            setStatus(`${label} concluído.`);
            await loadData();
        } catch (e) {
            setError((e as Error).message);
            setStatus(null);
        } finally {
            setLoading(false);
        }
    }

    const pieData = useMemo(
        () =>
            stats
                ? [
                      { name: "Bem avaliados", value: stats.wellRated },
                      { name: "Não bem avaliados", value: stats.notWellRated },
                      { name: "Não classificados", value: stats.unclassified },
                  ]
                : [],
        [stats]
    );

    return (
        <div className="container">
            <h1>🎬 Classificação de Filmes Bem Avaliados</h1>
            <p className="subtitle">
                Pipeline ETL (TMDB · Netflix CSV · IMDB) + Random Forest —
                Trabalho Final Data Science
            </p>

            <div className="toolbar">
                <button
                    disabled={loading}
                    onClick={() => runAction("Rodar ETL", api.runEtl)}
                >
                    ▶ Rodar ETL
                </button>
                <button
                    disabled={loading}
                    onClick={() =>
                        runAction("Treinar & Classificar", async () => {
                            const result = await api.classify();
                            setClassifyResult(result);
                        })
                    }
                >
                    🧠 Treinar & Classificar
                </button>
                <a href={api.exportPdfUrl()} target="_blank" rel="noreferrer">
                    <button className="secondary">📄 Exportar PDF</button>
                </a>
                <button className="secondary" onClick={loadData} disabled={loading}>
                    ↻ Atualizar
                </button>
            </div>

            {status && <div className="status info">{status}</div>}
            {error && <div className="status error">Erro: {error}</div>}

            {classifyResult && (
                <div className="panel">
                    <h3>Métricas do modelo (Random Forest)</h3>
                    <p className="subtitle">
                        Amostras: {classifyResult.training.samples} · Treino/Teste:{" "}
                        {classifyResult.training.trainSize}/
                        {classifyResult.training.testSize} · Predições aplicadas:{" "}
                        {classifyResult.predicted}
                    </p>
                    <div className="cards">
                        {Object.entries(classifyResult.training.metrics).map(
                            ([name, value]) => (
                                <div className="card" key={name}>
                                    <div className="value">
                                        {(value * 100).toFixed(1)}%
                                    </div>
                                    <div className="label">{name}</div>
                                </div>
                            )
                        )}
                    </div>
                </div>
            )}

            {stats && (
                <>
                    <div className="cards">
                        <Stat label="Total de filmes" value={stats.total} />
                        <Stat label="Bem avaliados" value={stats.wellRated} />
                        <Stat
                            label="Não bem avaliados"
                            value={stats.notWellRated}
                        />
                        <Stat
                            label="Não classificados"
                            value={stats.unclassified}
                        />
                        <Stat
                            label="Nota IMDB média"
                            value={
                                stats.averageImdbScore !== null
                                    ? stats.averageImdbScore.toFixed(2)
                                    : "-"
                            }
                        />
                    </div>

                    <div className="panel">
                        <h3>Distribuição da classificação</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart
                                margin={{
                                    top: 24,
                                    right: 16,
                                    bottom: 8,
                                    left: 16,
                                }}
                            >
                                <Pie
                                    data={pieData}
                                    dataKey="value"
                                    nameKey="name"
                                    outerRadius={85}
                                    label
                                >
                                    {pieData.map((_, index) => (
                                        <Cell
                                            key={index}
                                            fill={PIE_COLORS[index % PIE_COLORS.length]}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    {stats.byGenre.length > 0 && (
                        <div className="panel">
                            <h3>Top gêneros</h3>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={stats.byGenre}>
                                    <XAxis
                                        dataKey="genre"
                                        stroke="#94a3b8"
                                        angle={-20}
                                        textAnchor="end"
                                        height={70}
                                        interval={0}
                                        fontSize={11}
                                    />
                                    <YAxis stroke="#94a3b8" />
                                    <Tooltip />
                                    <Bar dataKey="count" fill="#e50914" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </>
            )}

            <div className="panel">
                <h3>Catálogo de filmes ({movies.length})</h3>
                <div className="filters">
                    <select
                        value={genreFilter}
                        onChange={(e) => setGenreFilter(e.target.value)}
                    >
                        <option value="">Todos os gêneros</option>
                        {stats?.byGenre.map((g) => (
                            <option key={g.genre} value={g.genre}>
                                {g.genre}
                            </option>
                        ))}
                    </select>
                    <select
                        value={ratedFilter}
                        onChange={(e) => setRatedFilter(e.target.value)}
                    >
                        <option value="">Todas as classificações</option>
                        <option value="true">Bem avaliados</option>
                        <option value="false">Não bem avaliados</option>
                    </select>
                </div>
                <MovieTable movies={movies.slice(0, 100)} />
            </div>
        </div>
    );
}

function Stat({ label, value }: { label: string; value: number | string }) {
    return (
        <div className="card">
            <div className="value">{value}</div>
            <div className="label">{label}</div>
        </div>
    );
}

function MovieTable({ movies }: { movies: Movie[] }) {
    if (movies.length === 0) {
        return (
            <p className="subtitle">
                Nenhum filme. Clique em "Rodar ETL" para extrair os dados.
            </p>
        );
    }

    return (
        <table>
            <thead>
                <tr>
                    <th>Título</th>
                    <th>Gênero</th>
                    <th>Ano</th>
                    <th>IMDB</th>
                    <th>TMDB</th>
                    <th>Classificação</th>
                    <th>Prob.</th>
                </tr>
            </thead>
            <tbody>
                {movies.map((m, i) => (
                    <tr key={m.id ?? i}>
                        <td>{m.title}</td>
                        <td>{m.genre ?? "-"}</td>
                        <td>{m.releaseYear ?? "-"}</td>
                        <td>{m.imdbScore ?? "-"}</td>
                        <td>{m.tmdbScore ?? "-"}</td>
                        <td>
                            <RatingBadge value={m.isWellRated} />
                        </td>
                        <td>
                            {m.predictionScore !== null
                                ? `${(m.predictionScore * 100).toFixed(0)}%`
                                : "-"}
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

function RatingBadge({ value }: { value: boolean | null }) {
    if (value === null)
        return <span className="badge unknown">não classificado</span>;
    return value ? (
        <span className="badge yes">bem avaliado</span>
    ) : (
        <span className="badge no">não</span>
    );
}
