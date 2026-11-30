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
        "Parâmetro 'limit' inválido. Informe um número inteiro positivo.",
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
        "Parâmetro 'offset' inválido. Informe um número inteiro não negativo.",
        "ValidationError",
        400,
      );
    }

    if (
      rawAlunoNome !== undefined &&
      (typeof rawAlunoNome !== "string" || rawAlunoNome.trim() === "")
    ) {
      throw errorCreate(
        "Parâmetro 'aluno_nome' inválido. Informe um texto não vazio.",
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
      success: "Sucesso",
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
      message:
        error.statusCode && error.statusCode < 500
          ? error.message
          : "Erro interno do servidor.",
    });
  }
};

module.exports = getPedidos;