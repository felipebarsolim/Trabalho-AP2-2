const repository = require("../repository/database/relatorios/getFaturamento");
const errorCreate = require("../utils/errorCreate");

const getFaturamento = async (req, res) => {
  try {
    const dataInicio =
      req.query.data_inicio ?? req.query.dataInicio ?? req.params.dataInicio;
    const dataFim =
      req.query.data_fim ?? req.query.dataFim ?? req.params.dataFim;

    if (!dataInicio || !dataFim) {
      throw errorCreate(
        "Os parâmetros data_inicio e data_fim são obrigatórios (YYYY-MM-DD).",
        "ValidationError",
        400,
      );
    }

    if (!isValidDate(dataInicio) || !isValidDate(dataFim)) {
      throw errorCreate(
        "Formato de data inválido. Use YYYY-MM-DD com uma data válida.",
        "ValidationError",
        400,
      );
    }

    if (dataFim < dataInicio) {
      throw errorCreate(
        "A data_fim não pode ser menor que a data_inicio.",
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

    return res.status(200).json({
      success: "Sucesso",
      periodo: { data_inicio: dataInicio, data_fim: dataFim },
      data: result,
    });
  } catch (error) {
    console.error("Erro no controller getFaturamento.js:", error.message);
    return res.status(error.statusCode || 500).json({
      error: error.name || "ServerError",
      message:
        error.statusCode && error.statusCode < 500
          ? error.message
          : "Erro interno do servidor.",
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