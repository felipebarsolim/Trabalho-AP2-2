const errorCreate = require("../utils/errorCreate");
const repository = require("../repository/database/produtos/deleteProdutos");

const deleteProduto = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            const error = errorCreate("Invalid ID", "ValidationError", 400);
            throw error;
        }
        const deleted = await repository.deleteProduto(id);
        if (!deleted) {
            const error = errorCreate("Product not found", "SearchError", 404);
            throw error;
        }
        return res.status(204).json({ success: "OK" });
    } catch (error) {
        if (error.code === "SQLITE_CONSTRAINT_FOREIGNKEY") {
            return res.status(409).json({
                success: "No",
                message: "Product with order foreign. Not possible to delete",
            });
        }
        console.error("Controller deleteProduto.js error, ", error.message);
        return res
            .status(error.statusCode || 500)
            .json({
                error: error.name || "ServerError",
                message: error.message || "InternalError",
            });
    }
};

module.exports = deleteProduto;
