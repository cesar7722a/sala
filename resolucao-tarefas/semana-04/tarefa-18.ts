import "dotenv/config";
import express from "express";
import apiRouter from "./routes/api.js";
import errorMiddleware from "./middlewares/error.middleware.js";
import { NotFoundMiddleware } from "./middlewares/router-not-found.middleware.js";

const app = express();

app.use(express.json());

app.use("/api/v1", apiRouter);

app.use(NotFoundMiddleware);

app.use(errorMiddleware);

const port = 7003;

app.listen(port, () => {
  console.log(`o server esta a rodar na porta ${port}`);
});
