const errorCreate = require("../utils/errorCreate");
const repository = require("../repository/database/produtos/deleteProdutos");

const deleteProduto = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            throw errorCreate("ID inválido.", "ValidationError", 400);
        }

        const deleted = await repository.deleteProduto(id);

        if (!deleted) {
            throw errorCreate("Produto não encontrado.", "SearchError", 404);
        }

        return res.status(204).send();
    } catch (error) {
        if (
            error.code === "SQLITE_CONSTRAINT_FOREIGNKEY" ||
            error.code === "SQLITE_CONSTRAINT_TRIGGER" ||
            error.code === "SQLITE_CONSTRAINT"
        ) {
            return res.status(409).json({
                error: "ConflictError",
                message:
                    "Não é possível excluir produto que possui pedidos vinculados.",
            });
        }

        console.error("Erro no controller deleteProduto.js:", error);

        return res.status(error.statusCode || 500).json({
            error: error.name || "ServerError",
            message:
                error.statusCode && error.statusCode < 500
                    ? error.message
                    : "Erro interno do servidor.",
        });
    }
};

module.exports = deleteProduto;
