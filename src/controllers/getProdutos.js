const repository = require("../repository/database/produtos/getProdutos");
const errorCreate = require("../utils/errorCreate");

const getProdutos = async (req, res) => {
    try {
        const { categoria, ativos } = req.query;

        if (
            categoria !== undefined &&
            (typeof categoria !== "string" || categoria.trim() === "")
        ) {
            throw errorCreate(
                "Invalid 'categoria' query. Provide one non-empty category.",
                "ValidationError",
                400,
            );
        }

        let ativoFilter;
        if (ativos !== undefined) {
            if (
                typeof ativos !== "string" ||
                !["true", "false"].includes(ativos.toLowerCase())
            ) {
                throw errorCreate(
                    "Invalid 'ativos' query. Use true or false.",
                    "ValidationError",
                    400,
                );
            }
            ativoFilter = ativos.toLowerCase() === "true";
        }

        const hasFilters = categoria !== undefined || ativoFilter !== undefined;
        const data = hasFilters
            ? await repository.getWithFilters(
                  categoria === undefined ? undefined : categoria.trim(),
                  ativoFilter,
              )
            : await repository.getAll();

        if (data.length === 0)
            return res
                .status(404)
                .json({ success: "No", message: "No data founded" });
        return res.status(200).json({ success: "OK", data });
    } catch (error) {
        console.error("Error in controller getProdutos.js, ", error);
        return res.status(error.statusCode || 500).json({
            error: error.name || "ServerError",
            message: error.message || "Internal Error",
        });
    }
};

module.exports = getProdutos;
