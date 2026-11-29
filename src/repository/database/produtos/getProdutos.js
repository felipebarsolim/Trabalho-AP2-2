const db = require("../../connection");

const PRODUTO_COLUMNS = ["id", "nome", "categoria", "preco", "estoque", "ativo"];

const getAll = async () => {
  return await db("produtos")
    .select(PRODUTO_COLUMNS)
    .orderBy("id", "asc");
};

const getProdutosById = async (id) => {
  return await db("produtos")
    .select(PRODUTO_COLUMNS)
    .where({ id })
    .first();
};

const getWithFilters = async (categoria, ativo) => {
  const query = db("produtos")
    .select(PRODUTO_COLUMNS)
    .orderBy("id", "asc");

  if (categoria !== undefined) {
    query.whereRaw("LOWER(categoria) = LOWER(?)", [categoria.trim()]);
  }

  if (ativo !== undefined) {
    query.where("ativo", ativo ? 1 : 0);
  }

  return await query;
};

module.exports = {
  getAll,
  getWithFilters,
  getProdutosById,
};