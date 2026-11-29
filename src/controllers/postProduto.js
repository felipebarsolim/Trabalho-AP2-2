const repository = require("../repository/database/produtos/postProdutos");
const errorCreate = require("../utils/errorCreate");
const validateBodyRequest = require("../utils/validateBodyRequest");

const postProduto = async (req, res) => {
  try {
    const data = req.body;
    if (!data || typeof data !== "object") {
      throw errorCreate("Empty or invalid body", "BodyError", 400);
    }

    validateBodyRequest(data, "nome", "categoria", "preco", "estoque");

    if (typeof data.nome !== "string" || data.nome.trim() === "") {
      throw errorCreate(
        "Nome is a required param. Insert a non-empty string",
        "ValidationError",
        400,
      );
    }

    if (typeof data.categoria !== "string" || data.categoria.trim() === "") {
      throw errorCreate(
        "Categoria is a required param. Insert a non-empty string",
        "ValidationError",
        400,
      );
    }

    const preco = Number(data.preco);
    const estoque = Number(data.estoque);

    if (
      typeof data.preco === "boolean" ||
      typeof data.estoque === "boolean" ||
      Number.isNaN(preco) ||
      !Number.isFinite(preco) ||
      preco <= 0
    ) {
      throw errorCreate(
        "Preco param must be a number greater than 0",
        "ValidationError",
        400,
      );
    }

    if (
      Number.isNaN(estoque) ||
      !Number.isInteger(estoque) ||
      estoque < 0
    ) {
      throw errorCreate(
        "Estoque param must be a non-negative integer",
        "ValidationError",
        400,
      );
    }

    const newProduct = await repository.postProduto({
      nome: data.nome.trim(),
      categoria: data.categoria.trim(),
      preco,
      estoque,
    });

    return res.status(201).json({ success: "OK", data: newProduct });
  } catch (error) {
    console.error("Controller postProduto.js error:", error);
    return res.status(error.statusCode || 500).json({
      error: error.name || "ServerError",
      message: error.message || "Internal Error",
    });
  }
};

module.exports = postProduto;