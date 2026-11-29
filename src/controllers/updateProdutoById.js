const errorCreate = require("../utils/errorCreate");
const repository = require("../repository/database/produtos/updateProdutos");

const updateProdutosById = async (req, res) => {
  try {
    const data = req.body;
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      throw errorCreate(
        "Invalid ID. Provide a positive integer.",
        "ValidationError",
        400,
      );
    }

    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw errorCreate("Empty or invalid body", "ValidationError", 400);
    }

    const updates = {};

    if (data.nome !== undefined) {
      if (typeof data.nome !== "string" || data.nome.trim() === "") {
        throw errorCreate(
          "Invalid 'nome'. Provide a non-empty string.",
          "ValidationError",
          400,
        );
      }
      updates.nome = data.nome.trim();
    }

    if (data.categoria !== undefined) {
      if (typeof data.categoria !== "string" || data.categoria.trim() === "") {
        throw errorCreate(
          "Invalid 'categoria'. Provide a non-empty string.",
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
          "Invalid 'preco'. Provide a number greater than 0.",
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
          "Invalid 'estoque'. Provide a non-negative integer.",
          "ValidationError",
          400,
        );
      }
      updates.estoque = estoque;
    }

    if (data.ativo !== undefined) {
      if (typeof data.ativo !== "boolean") {
        throw errorCreate(
          "Invalid 'ativo'. Provide a boolean (true or false).",
          "ValidationError",
          400,
        );
      }
      updates.ativo = data.ativo;
    }

    if (Object.keys(updates).length === 0) {
      throw errorCreate(
        "No valid fields provided to update.",
        "ValidationError",
        400,
      );
    }

    const updatedProduct = await repository.updateProdutoById(id, updates);

    if (!updatedProduct) {
      return res.status(404).json({
        success: "NO",
        message: "No data found to update",
      });
    }

    return res.status(200).json({
      success: "OK",
      data: updatedProduct,
    });
  } catch (error) {
    console.error("Error in controller updateProdutoById.js:", error);
    return res.status(error.statusCode || 500).json({
      error: error.name || "ServerError",
      message: error.message || "Internal Error",
    });
  }
};

module.exports = updateProdutosById;