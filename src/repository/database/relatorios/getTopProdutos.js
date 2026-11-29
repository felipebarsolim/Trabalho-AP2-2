const db = require("../../connection");

const getTopProdutos = async (limit = 5) => {
  const rows = await db("pedidos")
    .innerJoin("produtos", "pedidos.produto_id", "produtos.id")
    .select(
      "produtos.id as produto_id",
      "produtos.nome",
      "produtos.categoria",
    )
    .sum({ total_unidades_vendidas: "pedidos.quantidade" })
    .sum({ total_vendido_reais: "pedidos.valor_total" })
    .groupBy("produtos.id", "produtos.nome", "produtos.categoria")
    .orderBy("total_unidades_vendidas", "desc")
    .orderBy("total_vendido_reais", "desc")
    .limit(limit);

  return rows.map((row) => ({
    produto_id: row.produto_id,
    nome: row.nome,
    categoria: row.categoria,
    total_unidades_vendidas: Number(row.total_unidades_vendidas) || 0,
    total_vendido_reais: Number(
      (Number(row.total_vendido_reais) || 0).toFixed(2),
    ),
  }));
};

module.exports = {
  getTopProdutos,
};