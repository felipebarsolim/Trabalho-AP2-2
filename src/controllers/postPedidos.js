const repository = require("../repository/database/pedidos/postPedidos");
const validateBody = require("../utils/validateBodyRequest");
const errorCreate = require("../utils/errorCreate");

const postPedido = async (req, res) => {
  try {
    const body = req.body || {};
    const rawAlunoNome = body.aluno_nome ?? body.alunoNome;
    const rawProdutoId = body.produto_id ?? body.produtoId;
    const rawQuantidade = body.quantidade;

    validateBody(
      {
        aluno_nome: rawAlunoNome,
        produto_id: rawProdutoId,
        quantidade: rawQuantidade,
      },
      "aluno_nome",
      "produto_id",
      "quantidade",
    );

    if (typeof rawAlunoNome !== "string" || rawAlunoNome.trim() === "") {
      throw errorCreate(
        "Campo 'aluno_nome' é obrigatório e deve ser um texto não vazio.",
        "ValidationError",
        400,
      );
    }

    const produtoId = Number(rawProdutoId);
    const quantidade = Number(rawQuantidade);

    if (
      !Number.isInteger(produtoId) ||
      produtoId <= 0 ||
      !Number.isInteger(quantidade) ||
      quantidade < 1
    ) {
      throw errorCreate(
        "Dados inválidos: 'produto_id' deve ser inteiro positivo e 'quantidade' deve ser inteiro >= 1.",
        "ValidationError",
        400,
      );
    }

    const newOrder = {
      aluno_nome: rawAlunoNome.trim(),
      alunoNome: rawAlunoNome.trim(),
      produto_id: produtoId,
      produtoId,
      quantidade,
    };

    const result = await repository.postPedido(newOrder);
    return res.status(201).json({ success: "Sucesso", data: result });
  } catch (error) {
    console.error("Error in postPedidos.js Controller:", error.message);
    return res.status(error.statusCode || 500).json({
      error: error.name || "ServerError",
      message:
        error.statusCode && error.statusCode < 500
          ? error.message
          : "Erro interno do servidor.",
    });
  }
};

module.exports = postPedido;