const repository = require("../repository/database/relatorios/getVendaPorCategoria");

const getRelatorioVendasPorCategoria = async (req, res) => {
  try {
    const result = await repository.getRelatorioVendasPorCategoria();

    return res.status(200).json({
      success: "Sucesso",
      data: result || [],
    });
  } catch (error) {
    console.error("Error in getRelatorioVendasPorCategoria.js Controller:", error);
    return res.status(500).json({
      error: "ServerError",
      message: "Erro interno do servidor.",
    });
  }
};

module.exports = getRelatorioVendasPorCategoria;