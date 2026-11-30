import express from "express";
import apiRouter from "./routes/api.js";

const app = express();

app.use(express.json());

app.use("/api/v1", apiRouter);

const port = 7003;

app.listen(port, () => {
  console.log(`o server esta a rodar na porta ${port}`);
});
