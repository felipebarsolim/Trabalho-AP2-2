const db = require("../../connection");
const errorCreate = require("../../../utils/errorCreate");

const PRODUTO_COLUMNS = ["id", "nome", "categoria", "preco", "estoque", "ativo"];

const postProduto = async (data) => {
  const nomeLimpo = data.nome.trim();
  const categoriaLimpa = typeof data.categoria === "string" ? data.categoria.trim() : data.categoria;
  const precoNormalizado = Number(Number(data.preco).toFixed(2));

  const productExist = await db("produtos")
    .select("id")
    .whereRaw("LOWER(nome) = LOWER(?)", [nomeLimpo])
    .first();

  if (productExist) {
    throw errorCreate(
      "Já existe um produto com esse nome.",
      "ConflictError",
      409,
    );
  }

  const [id] = await db("produtos").insert({
    nome: nomeLimpo,
    categoria: categoriaLimpa,
    preco: precoNormalizado,
    estoque: data.estoque,
  });

  const newProduct = await db("produtos")
    .select(PRODUTO_COLUMNS)
    .where({ id })
    .first();

  if (!newProduct) {
    return null;
  }

  return {
    ...newProduct,
    ativo: Boolean(newProduct.ativo),
  };
};

module.exports = {
  postProduto,
};