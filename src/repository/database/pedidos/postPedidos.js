const db = require("../../connection");
const errorCreate = require("../../../utils/errorCreate");

const postPedido = async (data) => {
    return await db.transaction(async (trx) => {
        const produto = await trx("produtos")
            .where("id", data.produtoId)
            .first();

        if (!produto) {
            throw errorCreate("Product not found", "ValidationError", 404);
        }

        if (produto.estoque <= 0 || produto.estoque < data.quantidade) {
            throw errorCreate(
                "Product without stock to sale",
                "ValidationError",
                400,
            );
        }

        if (!produto.ativo) {
            throw errorCreate("Product is not active", "ValidationError", 400);
        }

        const valorTotal = produto.preco * data.quantidade;

        const [insertedId] = await trx("pedidos").insert({
            aluno_nome: data.alunoNome,
            produto_id: data.produtoId,
            quantidade: data.quantidade,
            valor_total: valorTotal,
        });

        await trx("produtos")
            .where("id", data.produtoId)
            .decrement("estoque", data.quantidade);

        return await trx("pedidos").where("id", insertedId).first();
    });
};

module.exports = {
    postPedido,
};
