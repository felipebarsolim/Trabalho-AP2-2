const db = require("../../connection");

const getAll = async (limit = 5, offset = 0, nomeAluno = undefined) => {
  const query = db("pedidos")
    .select(
      "pedidos.id",
      "pedidos.aluno_nome",
      "pedidos.produto_id",
      "pedidos.quantidade",
      "pedidos.valor_total",
    )
    .orderBy("pedidos.id", "asc")
    .limit(limit)
    .offset(offset);

  if (nomeAluno !== undefined && nomeAluno.trim() !== "") {
    query.where("pedidos.aluno_nome", "like", `%${nomeAluno.trim()}%`);
  }

  return await query;
};

const getById = async (id) => {
  return await db("pedidos")
    .select(
      "pedidos.id",
      "pedidos.aluno_nome",
      "pedidos.quantidade",
      "pedidos.valor_total",
      "produtos.id as produto_id",
      "produtos.nome as produto_nome",
    )
    .innerJoin("produtos", "pedidos.produto_id", "produtos.id")
    .where("pedidos.id", id)
    .first();
};

module.exports = {
  getAll,
  getById,
};