const db = require("../../connection");

const getTopProdutos = async (limit = 5) => {
    return await db("pedidos")
        .innerJoin("produtos", "pedidos.produto_id", "produtos.id")
        .select(
            "produtos.nome",
            db.raw(
                "SUM(pedidos.quantidade*produtos.preco) AS total_vendido_reais",
            ),
        )
        .sum({ total_unidades_vendidas: "pedidos.quantidade" })
        .groupBy("produtos.id", "produtos.nome")
        .orderBy("total_vendido_reais", "asc")
        .limit(limit);
};

module.exports = {
    getTopProdutos,
};
