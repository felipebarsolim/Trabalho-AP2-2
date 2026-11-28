const repository = require("../repository/database/relatorios/getTopProdutos");
const errorCreate = require("../utils/errorCreate");

const getTopProdutos = async (req, res) => {
    try {
        const { limit } = req.query;
        if (limit && !Number.isInteger(Number(limit))) {
            throw errorCreate(
                "Invalid limit on the URL's query",
                "ValidationError",
                400,
            );
        }
        const result = await repository.getTopProdutos(limit);
        if (!result || result.length === 0)
            return res
                .status(404)
                .json({ success: "NO", message: "No data founded" });
        return res.status(200).json({ success: "OK", data: result });
    } catch (error) {
        console.error("Error in getTopProdutos.js Controller, ", error);
        return res.status(error.statusCode || 500).json({
            error: error.name || "ServerError",
            message: error.message || "Internal Error",
        });
    }
};

module.exports = getTopProdutos;
