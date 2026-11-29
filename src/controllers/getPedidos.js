const repository = require("../repository/database/pedidos/getPedidos");
const errorCreate = require("../utils/errorCreate");

const getPedidos = async (req, res) => {
  try {
    const { limit, offset, aluno_nome, alunoNome } = req.query;
    const rawAlunoNome = aluno_nome ?? alunoNome;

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
      rawAlunoNome !== undefined &&
      (typeof rawAlunoNome !== "string" || rawAlunoNome.trim() === "")
    ) {
      throw errorCreate(
        "Invalid 'aluno_nome'. Use a non-empty string.",
        "ValidationError",
        400,
      );
    }

    const studentName =
      rawAlunoNome === undefined ? undefined : rawAlunoNome.trim();

    const result = await repository.getAll(
      numberLimit,
      numberOffset,
      studentName,
    );

    return res.status(200).json({
      success: "OK",
      pagination: {
        limit: numberLimit,
        offset: numberOffset,
      },
      data: result,
    });
  } catch (error) {
    console.error("Error in getPedidos.js controller:", error.message);
    return res.status(error.statusCode || 500).json({
      error: error.name || "ServerError",
      message: error.message || "Internal error",
    });
  }
};

module.exports = getPedidos;