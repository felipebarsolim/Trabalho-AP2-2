const db = require("../../connection");

const getRelatorioVendasPorCategoria = async () => {
  const rows = await db("pedidos")
    .innerJoin("produtos", "pedidos.produto_id", "produtos.id")
    .select("produtos.categoria")
    .sum({ total_vendido: "pedidos.valor_total" })
    .sum({ quantidade_itens_vendidos: "pedidos.quantidade" })
    .count({ total_pedidos: "pedidos.id" })
    .groupBy("produtos.categoria")
    .orderBy("total_vendido", "desc");

  return rows.map((row) => ({
    categoria: row.categoria,
    total_pedidos: Number(row.total_pedidos) || 0,
    quantidade_itens_vendidos: Number(row.quantidade_itens_vendidos) || 0,
    total_vendido: Number((Number(row.total_vendido) || 0).toFixed(2)),
  }));
};

module.exports = {
  getRelatorioVendasPorCategoria,
};