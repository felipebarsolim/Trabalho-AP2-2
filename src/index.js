const express = require("express");
const router = require("./routes/router");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(router);

// Rota não encontrada (404)
app.use((req, res) => {
  return res.status(404).json({
    error: "NotFound",
    message: `Rota ${req.method} ${req.originalUrl} não encontrada.`,
  });
});

// Middleware global de erro (ex.: JSON inválido no body)
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      error: "ValidationError",
      message: "Corpo JSON inválido.",
    });
  }

  console.error("Unhandled Express error:", err);
  return res.status(err.statusCode || err.status || 500).json({
    error: err.name || "ServerError",
    message: "Não foi possível processar a requisição.",
  });
});

app.listen(PORT, () => {
  console.log(`Server online on port ${PORT}`);
});