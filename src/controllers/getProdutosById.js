const repository = require("../repository/database/produtos/getProdutos");
const errorCreate = require("../utils/errorCreate");

const getProdutosById = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id)) {
            throw errorCreate("Invalid or Empty ID", "ValidationError", 400);
        }
        const data = await repository.getProdutosById(id);
        if (!data)
            return res
                .status(404)
                .json({ success: "NO", message: "ID not found in database" });
        return res.status(200).json({ success: "OK", data });
    } catch (error) {
        console.error("getProdutosById.js error, ", error);
        return res
            .status(error.statusCode || 500)
            .json({
                error: error.name || "ServerError",
                message: error.message || "Internal Error",
            });
    }
};

module.exports = getProdutosById;
