const repository = require("../repository/database/pedidos/getPedidos");
const errorCreate = require("../utils/errorCreate");

const getPedidosById = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id)) {
            throw errorCreate("Invalid ID", "ValidationError", 400);
        }
        const result = await repository.getById(id);
        if (!result)
            return res
                .status(404)
                .json({ success: "No", message: "ID not Found" });
        return res.status(200).json({ success: "OK", data: result });
    } catch (error) {
        console.error("error in getPedidosById.js Controller, ", error);
        return res.status(error.statusCode || 500).json({
            error: error.name || "ServerError",
            message: error.message || "Internal error",
        });
    }
};

module.exports = getPedidosById;
