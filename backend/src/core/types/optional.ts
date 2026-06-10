/**
 * Torna as chaves `K` opcionais em `T`, mantendo o restante obrigatório.
 * Usado pelos factory methods das entidades (ex.: `Movie.create`).
 */
export type Optional<T, K extends keyof T> = Pick<Partial<T>, K> & Omit<T, K>;
