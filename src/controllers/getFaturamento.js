const repository = require("../repository/database/relatorios/getFaturamento");
const errorCreate = require("../utils/errorCreate");

const getFaturamento = async (req, res) => {
    try {
        const { dataInicio, dataFim } = req.params;

        if (!isValidDate(dataInicio) || !isValidDate(dataFim)) {
            throw errorCreate(
                "Invalid date format. Expected YYYY-MM-DD with a valid calendar date",
                "ValidationError",
                400,
            );
        }

        if (dataFim < dataInicio) {
            throw errorCreate(
                "Start date cannot be greater than end date",
                "ValidationError",
                400,
            );
        }

        const dataInicioHorario = `${dataInicio} 00:00:00`;
        const dataFimHorario = `${dataFim} 23:59:59`;

        const result = await repository.getFaturamento(
            dataInicioHorario,
            dataFimHorario,
        );
        if (result === 0)
            return res
                .status(404)
                .json({ success: "NO", message: "No data founded to revenue" });
        return res.status(200).json({ success: "OK", data: result });
    } catch (error) {
        console.error("Error in getFaturamento.js Controller, ", error);
        return res.status(error.statusCode || 500).json({
            error: error.name || "ServerError",
            message: error.message || "Internal Error",
        });
    }
};

const isValidDate = (dateString) => {
    if (typeof dateString !== "string") return false;
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(dateString)) return false;
    const [year, month, day] = dateString.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
    );
};

module.exports = getFaturamento;
