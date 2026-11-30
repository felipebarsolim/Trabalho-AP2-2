const errorCreate = require("../utils/errorCreate");
const repository = require("../repository/database/pedidos/deletePedidos");

const deletePedido = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            throw errorCreate(
                "ID inválido. Informe um número inteiro positivo.",
                "ValidationError",
                400,
            );
        }

        const deleted = await repository.deletePedido(id);

        if (!deleted) {
            throw errorCreate("O pedido não existe.", "NotFoundError", 404);
        }

        return res.status(204).send();
    } catch (error) {
        console.error("Erro no controller deletePedido.js:", error);

        return res.status(error.statusCode || 500).json({
            error: error.name || "ServerError",
            message:
                error.statusCode && error.statusCode < 500
                    ? error.message
                    : "Erro interno do servidor.",
        });
    }
};

module.exports = deletePedido;
