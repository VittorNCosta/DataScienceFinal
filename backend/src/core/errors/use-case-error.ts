import HttpStatusCode from "@/core/enums/http-status-code";

/**
 * Erro de regra de negócio lançado pelos use cases.
 * O `key` é a chave i18n da mensagem; o `statusCode` define o HTTP retornado.
 */
export class UseCaseError extends Error {
    public readonly statusCode: HttpStatusCode;

    constructor(
        key: string,
        statusCode: HttpStatusCode = HttpStatusCode.BAD_REQUEST
    ) {
        super(key);
        this.name = "UseCaseError";
        this.statusCode = statusCode;
    }
}
