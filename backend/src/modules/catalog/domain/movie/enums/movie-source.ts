/**
 * Origem do registro de filme dentro do pipeline ETL.
 * Permite rastrear de qual fonte (extração) cada filme veio.
 */
export enum MovieSource {
    TMDB_API = "tmdb_api",
    NETFLIX_CSV = "netflix_csv",
    IMDB_WEB = "imdb_web",
}
