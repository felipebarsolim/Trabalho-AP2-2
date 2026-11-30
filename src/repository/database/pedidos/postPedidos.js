const db = require("../../connection");
const errorCreate = require("../../../utils/errorCreate");

const postPedido = async (data) => {
  return await db.transaction(async (trx) => {
    const produtoId = data.produto_id ?? data.produtoId;
    const alunoNome = data.aluno_nome ?? data.alunoNome;
    const quantidade = data.quantidade;

    const produto = await trx("produtos")
      .select("id", "nome", "preco", "estoque", "ativo")
      .where("id", produtoId)
      .first();

    if (!produto) {
      throw errorCreate("Produto não encontrado.", "NotFoundError", 404);
    }

    const isActive =
      produto.ativo === true || produto.ativo === 1 || Boolean(produto.ativo);
    if (!isActive) {
      throw errorCreate("O produto está inativo.", "ValidationError", 400);
    }

    if (produto.estoque <= 0 || produto.estoque < quantidade) {
      throw errorCreate(
        "Estoque insuficiente para atender ao pedido.",
        "ConflictError",
        409,
      );
    }

    const valorTotal = Number((Number(produto.preco) * quantidade).toFixed(2));

    const [insertedId] = await trx("pedidos").insert({
      aluno_nome: alunoNome,
      produto_id: produtoId,
      quantidade,
      valor_total: valorTotal,
    });

    await trx("produtos")
      .where("id", produtoId)
      .decrement("estoque", quantidade);

    return await trx("pedidos")
      .select("id", "aluno_nome", "produto_id", "quantidade", "valor_total")
      .where("id", insertedId)
      .first();
  });
};

module.exports = {
  postPedido,
};