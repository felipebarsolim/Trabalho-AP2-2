const repository = require("../repository/database/pedidos/getPedidos");
const errorCreate = require("../utils/errorCreate");

const getPedidosById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      throw errorCreate(
        "ID inválido. Informe um número inteiro positivo.",
        "ValidationError",
        400,
      );
    }

    const result = await repository.getById(id);

    if (!result) {
      return res.status(404).json({
        success: "Não",
        message: "Pedido não encontrado.",
      });
    }

    return res.status(200).json({
      success: "Sucesso",
      data: result,
    });
  } catch (error) {
    console.error("Erro no controller getPedidosById.js:", error);
    return res.status(error.statusCode || 500).json({
      error: error.name || "ServerError",
      message:
        error.statusCode && error.statusCode < 500
          ? error.message
          : "Erro interno do servidor.",
    });
  }
};

module.exports = getPedidosById;