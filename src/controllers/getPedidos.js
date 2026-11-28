const repository = require("../repository/database/pedidos/getPedidos");
const errorCreate = require("../utils/errorCreate");

const getPedidos = async (req, res) => {
    try {
        const { limit, offset, alunoNome } = req.query;

        const numberLimit = limit === undefined ? 5 : Number(limit);
        if (
            limit !== undefined &&
            (typeof limit !== "string" ||
                limit.trim() === "" ||
                !Number.isSafeInteger(numberLimit) ||
                numberLimit <= 0)
        ) {
            throw errorCreate(
                "Invalid 'limit'. Use a positive integer.",
                "ValidationError",
                400,
            );
        }

        const numberOffset = offset === undefined ? 0 : Number(offset);
        if (
            offset !== undefined &&
            (typeof offset !== "string" ||
                offset.trim() === "" ||
                !Number.isSafeInteger(numberOffset) ||
                numberOffset < 0)
        ) {
            throw errorCreate(
                "Invalid 'offset'. Use a non-negative integer.",
                "ValidationError",
                400,
            );
        }

        if (
            alunoNome !== undefined &&
            (typeof alunoNome !== "string" || alunoNome.trim() === "")
        ) {
            throw errorCreate(
                "Invalid 'alunoNome'. Use a non-empty string.",
                "ValidationError",
                400,
            );
        }

        const studentName =
            alunoNome === undefined ? undefined : alunoNome.trim();
        const result = await repository.getAll(
            numberLimit,
            numberOffset,
            studentName,
        );
        if (result.length === 0)
            return res
                .status(404)
                .json({ success: "No", message: "No data founded" });
        return res.status(200).json({ success: "Ok", data: result });
    } catch (error) {
        console.log("Error in getPedidos.js controller, ", error.message);
        res.status(error.statusCode || 500).json({
            error: error.name,
            message: error.message || "internal error",
        });
    }
};

module.exports = getPedidos;
