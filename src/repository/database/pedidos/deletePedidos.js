const db = require("../../connection");
const errorCreate = require("../../../utils/errorCreate");

const deletePedido = async (id) => {
  return await db.transaction(async (trx) => {
    const order = await trx("pedidos")
      .select("produto_id", "quantidade")
      .where({ id })
      .first();

    if (!order) {
      throw errorCreate("O pedido não existe.", "NotFoundError", 404);
    }

    const deletedLines = await trx("pedidos").where({ id }).del();

    if (deletedLines === 0) {
      throw errorCreate("O pedido não existe.", "NotFoundError", 404);
    }

    await trx("produtos")
      .where("id", order.produto_id)
      .increment("estoque", order.quantidade);

    return deletedLines > 0;
  });
};

module.exports = {
  deletePedido,
};