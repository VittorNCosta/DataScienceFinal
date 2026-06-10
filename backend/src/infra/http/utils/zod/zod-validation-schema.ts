import HttpStatusCode from "@/core/enums/http-status-code";
import { UseCaseError } from "@/core/errors/use-case-error";
import { z, ZodType } from "zod";

/**
 * Valida `data` contra um schema Zod. Em caso de erro, lança `UseCaseError`
 * com status 400 e a primeira mensagem de validação.
 */
export function zodValidationSchema<T extends ZodType>(
    schema: T,
    data: unknown
): z.infer<T> {
    const result = schema.safeParse(data);

    if (!result.success) {
        const firstIssue = result.error.issues[0];
        const path = firstIssue?.path.join(".") ?? "campo";
        throw new UseCaseError(
            `Validação falhou em "${path}": ${firstIssue?.message}`,
            HttpStatusCode.BAD_REQUEST
        );
    }

    return result.data;
}
