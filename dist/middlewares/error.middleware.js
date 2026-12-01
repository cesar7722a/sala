import { AppError } from "../errors/AppError.js";
/**
 * Middleware Global de Tratamento de Erros
 * Obrigatório ter exactamente 4 argumentos: (err, req, res, next)
 */
export default function errorMiddleware(err, req, res, _next) {
    if (err instanceof AppError) {
        res.status(err.statusCode).json({
            status: "error",
            message: err.message,
        });
        return;
    }
    const errorMessage = err instanceof Error ? err.message : "Erro desconhecido";
    const errorStack = err instanceof Error ? err.stack : undefined;
    console.error("💥 [Erro Inesperado 500]:", {
        method: req.method,
        url: req.originalUrl,
        message: errorMessage,
        stack: errorStack,
    });
    res.status(500).json({
        status: "error",
        message: "Internal Server Error",
    });
}
