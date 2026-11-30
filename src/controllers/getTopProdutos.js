const repository = require("../repository/database/relatorios/getTopProdutos");
const errorCreate = require("../utils/errorCreate");

const getTopProdutos = async (req, res) => {
  try {
    const { limit } = req.query;

    let parsedLimit = 5;
    if (limit !== undefined) {
      const num = Number(limit);
      if (
        typeof limit !== "string" ||
        limit.trim() === "" ||
        !Number.isInteger(num) ||
        num <= 0
      ) {
        throw errorCreate(
          "Parâmetro 'limit' inválido. Informe um número inteiro positivo.",
          "ValidationError",
          400,
        );
      }
      parsedLimit = num;
    }

    const result = await repository.getTopProdutos(parsedLimit);

    return res.status(200).json({
      success: "Sucesso",
      data: result || [],
    });
  } catch (error) {
    console.error("Error in getTopProdutos.js Controller:", error);
    return res.status(error.statusCode || 500).json({
      error: error.name || "ServerError",
      message:
        error.statusCode && error.statusCode < 500
          ? error.message
          : "Erro interno do servidor.",
    });
  }
};

module.exports = getTopProdutos;