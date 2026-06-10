import { Movie } from "@/modules/catalog/domain/movie/entities/movie";
import { MovieSource } from "@/modules/catalog/domain/movie/enums/movie-source";
import {
    MovieTransformService,
    WELL_RATED_THRESHOLD,
} from "@/modules/catalog/domain/movie/services/movie-transform-service";
import { TransformMoviesUseCase } from "@/modules/catalog/application/movie/use-cases/transform/transform-movies-use-case";
import { beforeEach, describe, expect, it } from "vitest";

let sut: TransformMoviesUseCase;

describe("Transform movies use case", () => {
    beforeEach(() => {
        sut = new TransformMoviesUseCase();
    });

    it("should deduplicate movies with the same title across sources", async () => {
        const movies = [
            Movie.create({
                title: "The Irishman",
                imdbScore: 7.8,
                sources: [MovieSource.NETFLIX_CSV],
            }),
            Movie.create({
                title: "the irishman",
                tmdbScore: 7.5,
                sources: [MovieSource.TMDB_API],
            }),
        ];

        const result = await sut.execute({ movies });

        expect(result.movies).toHaveLength(1);
        expect(result.removedDuplicates).toBe(1);
        expect(result.movies[0]?.sources).toEqual(
            expect.arrayContaining([
                MovieSource.NETFLIX_CSV,
                MovieSource.TMDB_API,
            ])
        );
    });

    it("should label movies as well-rated based on the IMDB threshold", () => {
        expect(MovieTransformService.labelWellRated(WELL_RATED_THRESHOLD)).toBe(
            true
        );
        expect(MovieTransformService.labelWellRated(4.2)).toBe(false);
        expect(MovieTransformService.labelWellRated(null)).toBeNull();
    });

    it("should parse year and primary language from raw values", () => {
        expect(MovieTransformService.parseYear("August 5, 2019")).toBe(2019);
        expect(MovieTransformService.primaryLanguage("English/Japanese")).toBe(
            "English"
        );
    });
});
