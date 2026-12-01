import { ConflictError } from "./conflict-error";
import { NotFoundError } from "./not-found-error";
import { UnauthorizedError } from "./unauthorized-error";

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode = 400) {
    super(message);

    this.statusCode = statusCode;
    this.isOperational = true;
    this.name = this.constructor.name;

    Error.captureStackTrace(this, this.constructor);
  }
}

// const error0 = new AppError("erro interno", 500);
// const error1 = new UnauthorizedError("Utilizador nao autorizado");
// const error2 = new NotFoundError("Nao encontrado");
// const error3 = new ConflictError("o recurso ja se encontra na base de dados");

// console.log(error0 instanceof AppError);
// console.log(error1 instanceof UnauthorizedError);
// console.log(error2 instanceof NotFoundError);
// console.log(error3 instanceof ConflictError);

// console.log("Propriedade: AppError")
// console.log(error0.name)
// console.log(error0.message)
// console.log(error0.isOperational)
// console.log(error0.stack)
// console.log(error0.statusCode)

// console.log("Propriedade: UnauthorizedError")
// console.log(error1.name)
// console.log(error1.message)
// console.log(error1.isOperational)
// console.log(error1.stack)
// console.log(error1.statusCode)

// console.log("Propriedade: NotFoundError")
// console.log(error2.name)
// console.log(error2.message)
// console.log(error2.isOperational)
// console.log(error2.stack)
// console.log(error2.statusCode)

// console.log("Propriedade: ConflictError")
// console.log(error3.name)
// console.log(error3.message)
// console.log(error3.isOperational)
// console.log(error3.stack)
// console.log(error3.statusCode)
