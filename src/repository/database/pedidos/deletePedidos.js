const db = require("../../connection");
const errorCreate = require("../../../utils/errorCreate");
const knex = require("knex");

const deletePedido = async (id) => {
    return await knex.transaction(async (trx) => {
        const order = await trx("pedidos")
            .select("produto_id, quandidade")
            .where({ id })
            .first();

        if (!order) {
            throw errorCreate("Order do not exists", "ValidationError", 404);
        }

        await trx("produtos")
            .where("id", order.produto_id)
            .increment("estoque", order.quantidade);

        const deletedLines = await db("pedidos").where({ id }).del();

        return deletedLines > 0;
    });
};

module.exports = {
    deletePedido,
};
