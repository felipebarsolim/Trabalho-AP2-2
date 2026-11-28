const repository = require("../repository/database/pedidos/postPedidos");
const validateBody = require("../utils/validateBodyRequest");
const errorCreate = require("../utils/errorCreate");

const postPedido = async (req, res) => {
    try {
        const data = req.body;
        validateBody(data, "alunoNome", "produtoId", "quantidade");
        const produtoId = Number(data.produtoId);
        const quantidade = Number(data.quantidade);
        if (
            (!data.alunoNome !== "string",
            !Number.isInteger(produtoId) ||
                !Number.isInteger(quantidade) ||
                quantidade <= 0)
        ) {
            throw errorCreate("Invalid data send", "ValidationError", 400);
        }
        const newOrder = {
            alunoNome: data.alunoNome.trim(),
            produtoId,
            quantidade,
        };

        const result = await repository.postPedido(newOrder);
        return res.status(201).json({ success: "OK", data: result });
    } catch (error) {
        console.error("Error in postPedidos.js Controller, ", error.message);
        return res.status(error.statusCode || 500).json({
            error: error.name || "Server Error",
            message: error.message || "Internal Error",
        });
    }
};

module.exports = postPedido;
