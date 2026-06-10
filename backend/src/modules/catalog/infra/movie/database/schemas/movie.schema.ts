import { MovieSource } from "@/modules/catalog/domain/movie/enums/movie-source";
import { model, Schema } from "mongoose";

export interface MovieDocument {
    _id: string;
    title: string;
    genre: string | null;
    language: string | null;
    release_year: number | null;
    runtime: number | null;
    imdb_score: number | null;
    tmdb_score: number | null;
    vote_count: number | null;
    sources: MovieSource[];
    is_well_rated: boolean | null;
    prediction_score: number | null;
    created_at: Date;
    updated_at: Date;
}

const movieSchema = new Schema<MovieDocument>(
    {
        title: { type: String, required: true },
        genre: { type: String, default: null },
        language: { type: String, default: null },
        release_year: { type: Number, default: null },
        runtime: { type: Number, default: null },
        imdb_score: { type: Number, default: null },
        tmdb_score: { type: Number, default: null },
        vote_count: { type: Number, default: null },
        sources: { type: [String], enum: Object.values(MovieSource), default: [] },
        is_well_rated: { type: Boolean, default: null },
        prediction_score: { type: Number, default: null },
        created_at: { type: Date, default: () => new Date() },
        updated_at: { type: Date, default: () => new Date() },
    },
    { collection: "movies" }
);

movieSchema.index({ title: 1 }, { unique: true });

export const MovieModel = model<MovieDocument>("Movie", movieSchema);
