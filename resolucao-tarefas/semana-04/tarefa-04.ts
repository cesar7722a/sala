import express from "express";

const app = express();

app.use(express.json());

const port = 7003;

app.listen(port, () => {
  console.log(`o server esta a rodar na porta ${port}`);
});
