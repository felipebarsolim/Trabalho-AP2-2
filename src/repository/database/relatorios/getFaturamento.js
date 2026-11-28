const db = require("../../connection");

const getFaturamento = async (dataInicio, dataFim) => {
    const result = await db("pedidos")
        .innerJoin("produtos", "pedidos.produto_id", "produtos.id")
        .whereBetween("pedidos.created_at", [dataInicio, dataFim])
        .sum({ valor_total: db.raw("pedidos.quantidade*produtos.preco") })
        .first();
    return Number(result?.valor_total) || 0;
};

module.exports = {
    getFaturamento,
};
