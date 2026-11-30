const errorCreate = require("../utils/errorCreate");
const repository = require("../repository/database/produtos/updateProdutos");

const updateProdutosById = async (req, res) => {
  try {
    const data = req.body;
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      throw errorCreate(
        "ID inválido. Informe um número inteiro positivo.",
        "ValidationError",
        400,
      );
    }

    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw errorCreate(
        "Corpo da requisição vazio ou inválido.",
        "ValidationError",
        400,
      );
    }

    const updates = {};

    if (data.nome !== undefined) {
      if (typeof data.nome !== "string" || data.nome.trim() === "") {
        throw errorCreate(
          "Campo 'nome' inválido. Informe um texto não vazio.",
          "ValidationError",
          400,
        );
      }
      updates.nome = data.nome.trim();
    }

    if (data.categoria !== undefined) {
      if (typeof data.categoria !== "string" || data.categoria.trim() === "") {
        throw errorCreate(
          "Campo 'categoria' inválido. Informe um texto não vazio.",
          "ValidationError",
          400,
        );
      }
      updates.categoria = data.categoria.trim();
    }

    if (data.preco !== undefined) {
      const preco = Number(data.preco);
      if (
        typeof data.preco === "boolean" ||
        !Number.isFinite(preco) ||
        preco <= 0
      ) {
        throw errorCreate(
          "Campo 'preco' inválido. Informe um número maior que zero.",
          "ValidationError",
          400,
        );
      }
      updates.preco = preco;
    }

    if (data.estoque !== undefined) {
      const estoque = Number(data.estoque);
      if (
        typeof data.estoque === "boolean" ||
        !Number.isInteger(estoque) ||
        estoque < 0
      ) {
        throw errorCreate(
          "Campo 'estoque' inválido. Informe um número inteiro não negativo.",
          "ValidationError",
          400,
        );
      }
      updates.estoque = estoque;
    }

    if (data.ativo !== undefined) {
      if (typeof data.ativo !== "boolean") {
        throw errorCreate(
          "Campo 'ativo' inválido. Informe um valor booleano (true ou false).",
          "ValidationError",
          400,
        );
      }
      updates.ativo = data.ativo;
    }

    if (Object.keys(updates).length === 0) {
      throw errorCreate(
        "Nenhum campo válido foi informado para atualização.",
        "ValidationError",
        400,
      );
    }

    const updatedProduct = await repository.updateProdutoById(id, updates);

    if (!updatedProduct) {
      return res.status(404).json({
        success: "Não",
        message: "Nenhum dado encontrado para atualizar.",
      });
    }

    return res.status(200).json({
      success: "Sucesso",
      data: updatedProduct,
    });
  } catch (error) {
    console.error("Error in controller updateProdutoById.js:", error);
    return res.status(error.statusCode || 500).json({
      error: error.name || "ServerError",
      message:
        error.statusCode && error.statusCode < 500
          ? error.message
          : "Erro interno do servidor.",
    });
  }
};

module.exports = updateProdutosById;