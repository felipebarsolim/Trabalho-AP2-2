const db = require("../../connection");

const getAll = async (limit = 5, offset = 0, nomeAluno = undefined) => {
    const query = db("pedidos").limit(limit).offset(offset);

    if (nomeAluno !== undefined) {
        query.where("aluno_nome", "like", nomeAluno);
    }

    const result = await query;
    return result;
};

const getById = async (id) => {
    return await db("pedidos")
        .select(
            "pedidos.id",
            "pedidos.quantidade",
            "pedidos.valor_total",
            "pedidos.aluno_nome",
            "produtos.id as produto_id",
            "produtos.nome as produto_nome",
        )
        .innerJoin("produtos", function () {
            this.on("pedidos.produto_id", "=", "produtos.id");
        })
        .where("pedidos.id", "=", id)
        .first();
};

module.exports = {
    getAll,
    getById,
};
