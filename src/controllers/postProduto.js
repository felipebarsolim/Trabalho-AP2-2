const repository = require("../repository/database/produtos/postProdutos");
const errorCreate = require("../utils/errorCreate");
const validateBodyRequest = require("../utils/validateBodyRequest");

const postProduto = async (req, res) => {
  try {
    const data = req.body;
    if (!data || typeof data !== "object") {
      throw errorCreate(
        "Corpo da requisição vazio ou inválido.",
        "BodyError",
        400,
      );
    }

    validateBodyRequest(data, "nome", "categoria", "preco", "estoque");

    if (typeof data.nome !== "string" || data.nome.trim() === "") {
      throw errorCreate(
        "O campo 'nome' é obrigatório e deve conter um texto não vazio.",
        "ValidationError",
        400,
      );
    }

    if (typeof data.categoria !== "string" || data.categoria.trim() === "") {
      throw errorCreate(
        "O campo 'categoria' é obrigatório e deve conter um texto não vazio.",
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
        "O campo 'preco' deve ser um número maior que zero.",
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
        "O campo 'estoque' deve ser um número inteiro não negativo.",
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

    return res.status(201).json({ success: "Sucesso", data: newProduct });
  } catch (error) {
    console.error("Controller postProduto.js error:", error);
    return res.status(error.statusCode || 500).json({
      error: error.name || "ServerError",
      message:
        error.statusCode && error.statusCode < 500
          ? error.message
          : "Erro interno do servidor.",
    });
  }
};

module.exports = postProduto;