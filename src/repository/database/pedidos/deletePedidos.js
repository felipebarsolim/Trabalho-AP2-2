const db = require("../../connection");
const errorCreate = require("../../../utils/errorCreate");

const deletePedido = async (id) => {
  return await db.transaction(async (trx) => {
    const order = await trx("pedidos")
      .select("produto_id", "quantidade")
      .where({ id })
      .first();

    if (!order) {
      throw errorCreate("Order does not exist", "NotFoundError", 404);
    }

    await trx("produtos")
      .where("id", order.produto_id)
      .increment("estoque", order.quantidade);

    const deletedLines = await trx("pedidos").where({ id }).del();

    return deletedLines > 0;
  });
};

module.exports = {
  deletePedido,
};