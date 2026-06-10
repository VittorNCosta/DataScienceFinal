import { Movie } from "@/modules/catalog/domain/movie/entities/movie";
import {
    MovieRepository,
    MovieStats,
} from "@/modules/catalog/domain/movie/repositories/movie-repository";
import { injectable } from "tsyringe";

import { MongoMovieMapper } from "../mappers/mongo-movie-mapper";
import { MovieModel } from "../schemas/movie.schema";

@injectable()
export class MongoMovieRepository extends MovieRepository {
    async upsertMany(movies: Movie[]): Promise<number> {
        if (movies.length === 0) return 0;

        const operations = movies.map((movie) => {
            // `created_at` é gerido pelo $setOnInsert; removê-lo do $set evita o
            // conflito do Mongo (code 40) de atualizar o mesmo campo em dois operadores.
            const { created_at, ...doc } = MongoMovieMapper.toPersistency(movie);
            void created_at;
            return {
                updateOne: {
                    filter: { title: movie.title },
                    update: {
                        $set: { ...doc, updated_at: new Date() },
                        $setOnInsert: { created_at: movie.createdAt },
                    },
                    upsert: true,
                },
            };
        });

        const result = await MovieModel.bulkWrite(operations);
        return (result.upsertedCount ?? 0) + (result.modifiedCount ?? 0);
    }

    async findByTitle(title: Movie["title"]): Promise<Movie | null> {
        const doc = await MovieModel.findOne({ title }).lean<MovieDocumentLean>();
        return doc ? MongoMovieMapper.toDomain(doc) : null;
    }

    async findMany(filters?: {
        genre?: string;
        isWellRated?: boolean;
    }): Promise<Movie[]> {
        const query: Record<string, unknown> = {};
        if (filters?.genre) query.genre = filters.genre;
        if (filters?.isWellRated !== undefined)
            query.is_well_rated = filters.isWellRated;

        const docs = await MovieModel.find(query).lean<MovieDocumentLean[]>();
        return docs.map(MongoMovieMapper.toDomain);
    }

    async findLabeled(): Promise<Movie[]> {
        const docs = await MovieModel.find({
            is_well_rated: { $ne: null },
        }).lean<MovieDocumentLean[]>();
        return docs.map(MongoMovieMapper.toDomain);
    }

    async save(movie: Movie): Promise<Movie> {
        const doc = MongoMovieMapper.toPersistency(movie);
        const updated = await MovieModel.findOneAndUpdate(
            { title: movie.title },
            { $set: { ...doc, updated_at: new Date() } },
            { upsert: true, new: true }
        ).lean<MovieDocumentLean>();
        return MongoMovieMapper.toDomain(updated);
    }

    async stats(): Promise<MovieStats> {
        const [total, wellRated, notWellRated, unclassified, byGenreRaw, avg] =
            await Promise.all([
                MovieModel.countDocuments(),
                MovieModel.countDocuments({ is_well_rated: true }),
                MovieModel.countDocuments({ is_well_rated: false }),
                MovieModel.countDocuments({ is_well_rated: null }),
                MovieModel.aggregate<{ _id: string | null; count: number }>([
                    { $group: { _id: "$genre", count: { $sum: 1 } } },
                    { $sort: { count: -1 } },
                    { $limit: 10 },
                ]),
                MovieModel.aggregate<{ _id: null; avg: number }>([
                    { $match: { imdb_score: { $ne: null } } },
                    { $group: { _id: null, avg: { $avg: "$imdb_score" } } },
                ]),
            ]);

        return {
            total,
            wellRated,
            notWellRated,
            unclassified,
            averageImdbScore: avg[0]?.avg ?? null,
            byGenre: byGenreRaw.map((g) => ({
                genre: g._id ?? "Desconhecido",
                count: g.count,
            })),
        };
    }

    async clear(): Promise<void> {
        await MovieModel.deleteMany({});
    }
}

type MovieDocumentLean = Parameters<typeof MongoMovieMapper.toDomain>[0];
