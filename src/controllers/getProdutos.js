const repository = require("../repository/database/produtos/getProdutos");
const errorCreate = require("../utils/errorCreate");

const getProdutos = async (req, res) => {
  try {
    const { categoria, ativo, ativos } = req.query;
    const rawAtivo = ativo ?? ativos;

    if (
      categoria !== undefined &&
      (typeof categoria !== "string" || categoria.trim() === "")
    ) {
      throw errorCreate(
        "Filtro 'categoria' inválido. Informe um texto não vazio.",
        "ValidationError",
        400,
      );
    }

    let ativoFilter;
    if (rawAtivo !== undefined) {
      if (
        typeof rawAtivo !== "string" ||
        !["true", "false"].includes(rawAtivo.toLowerCase())
      ) {
        throw errorCreate(
          "Filtro 'ativo' inválido. Use true ou false.",
          "ValidationError",
          400,
        );
      }
      ativoFilter = rawAtivo.toLowerCase() === "true";
    }

    const hasFilters = categoria !== undefined || ativoFilter !== undefined;
    const data = hasFilters
      ? await repository.getWithFilters(
          categoria === undefined ? undefined : categoria.trim(),
          ativoFilter,
        )
      : await repository.getAll();

    return res.status(200).json({
      success: "Sucesso",
      data,
    });
  } catch (error) {
    console.error("Erro no controller getProdutos.js:", error);
    return res.status(error.statusCode || 500).json({
      error: error.name || "ServerError",
      message:
        error.statusCode && error.statusCode < 500
          ? error.message
          : "Erro interno do servidor.",
    });
  }
};

module.exports = getProdutos;