const db = require("../../connection");
const errorCreate = require("../../../utils/errorCreate");

const PRODUTO_COLUMNS = ["id", "nome", "categoria", "preco", "estoque", "ativo"];
const ALLOWED_FIELDS = ["nome", "categoria", "preco", "estoque", "ativo"];

const formatProduto = (row) => {
  if (!row) return null;
  return {
    ...row,
    ativo: Boolean(row.ativo),
  };
};

const updateProdutoById = async (id, data) => {
  const existing = await db("produtos")
    .select(PRODUTO_COLUMNS)
    .where({ id })
    .first();

  if (!existing) {
    return null;
  }

  const toUpdate = {};

  for (const field of ALLOWED_FIELDS) {
    if (data[field] !== undefined) {
      if (field === "nome" && typeof data.nome === "string") {
        const nomeLimpo = data.nome.trim();
        const duplicate = await db("produtos")
          .select("id")
          .whereRaw("LOWER(nome) = LOWER(?)", [nomeLimpo])
          .andWhereNot("id", id)
          .first();

        if (duplicate) {
          throw errorCreate(
            "Já existe um produto com esse nome.",
            "ConflictError",
            409,
          );
        }
        toUpdate.nome = nomeLimpo;
      } else if (field === "categoria" && typeof data.categoria === "string") {
        toUpdate.categoria = data.categoria.trim();
      } else if (field === "preco") {
        toUpdate.preco = Number(Number(data.preco).toFixed(2));
      } else if (field === "ativo") {
        toUpdate.ativo = data.ativo ? 1 : 0;
      } else {
        toUpdate[field] = data[field];
      }
    }
  }

  if (Object.keys(toUpdate).length === 0) {
    return formatProduto(existing);
  }

  const affectedLines = await db("produtos").where({ id }).update(toUpdate);
  if (affectedLines === 0) {
    return null;
  }

  const updatedProduct = await db("produtos")
    .select(PRODUTO_COLUMNS)
    .where({ id })
    .first();

  return formatProduto(updatedProduct);
};

module.exports = {
  updateProdutoById,
};