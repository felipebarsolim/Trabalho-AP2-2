const errorCreate = require("../utils/errorCreate");
const repository = require("../repository/database/produtos/updateProdutos");

const updateProdutosById = async (req, res) => {
    try {
        const data = req.body;
        const id = Number(req.params.id);

        if (!id || !Number.isInteger(id)) {
            const error = errorCreate("Invalid Id", "RequestError", 400);
            throw error;
        }

        if (!data) {
            const error = errorCreate("Empty body", "RequestError", 400);
            throw error;
        }

        if (data.preco) {
            const preco = Number(data.preco);
            if (!Number.isInteger(preco) || preco <= 0) {
                const error = errorCreate(
                    "Invalid 'preco'",
                    "ValidationError",
                    400,
                );
                throw error;
            }
        }

        if (data.estoque) {
            const estoque = Number(data.estoque);
            if (!Number.isInteger(estoque) || estoque <= 0) {
                const error = errorCreate(
                    "Invalid 'estoque'",
                    "ValidationError",
                    400,
                );
                throw error;
            }
        }

        const updatedProduct = await repository.updateProdutoById(id, data);
        if (updatedProduct === null)
            return res
                .status(404)
                .json({ success: "NO", message: "No data Founded to Update" });
        return res.status(200).json({ success: "OK", data: updatedProduct });
    } catch (error) {
        console.error("Error in controller updateProdutoById.js, ", error);
        return res
            .status(error.statusCode || 500)
            .json({
                error: error.name || "ServerError",
                message: error.message || "Internal Error",
            });
    }
};

module.exports = updateProdutosById;
