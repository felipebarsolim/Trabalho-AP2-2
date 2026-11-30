const repository = require("../repository/database/produtos/getProdutos");
const errorCreate = require("../utils/errorCreate");

const getProdutosById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      throw errorCreate(
        "ID inválido. Informe um número inteiro positivo.",
        "ValidationError",
        400,
      );
    }

    const data = await repository.getProdutosById(id);

    if (!data) {
      return res.status(404).json({
        success: "Não",
        message: "Produto não encontrado no banco de dados.",
      });
    }

    return res.status(200).json({
      success: "Sucesso",
      data,
    });
  } catch (error) {
    console.error("Erro no controller getProdutosById.js:", error);
    return res.status(error.statusCode || 500).json({
      error: error.name || "ServerError",
      message:
        error.statusCode && error.statusCode < 500
          ? error.message
          : "Erro interno do servidor.",
    });
  }
};

module.exports = getProdutosById;