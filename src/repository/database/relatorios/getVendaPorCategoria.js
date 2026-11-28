const db = require("../../connection");

const getRelatorioVendasPorCategoria = async () => {
    return await db("pedidos")
        .innerJoin("produtos", "pedidos.produto_id", "produtos.id")
        .select(
            "produtos.categoria",
            db.raw("SUM(pedidos.quantidade * produtos.preco) AS total_vendido"),
        )
        .sum({ quantidade_itens_vendidos: "pedidos.quantidade" })
        .count({ total_pedidos: "pedidos.id" })
        .groupBy("produtos.categoria");
};

module.exports = {
    getRelatorioVendasPorCategoria,
};
