const db = require("../../connection");
const errorCreate = require("../../../utils/errorCreate");

const postProduto = async (data) => {
    const productExist = await db("produtos")
        .whereRaw("LOWER(nome) = LOWER(?)", [data.nome.trim()])
        .first();

    if (productExist) {
        throw errorCreate("Product name already exists", "ConflictError", 409);
    }

    const [id] = await db("produtos").insert({
        nome: data.nome.trim(),
        categoria: data.categoria,
        preco: data.preco,
        estoque: data.estoque,
    });

    const newProduct = await db("produtos").where({ id }).first();
    return {
        ...newProduct,
        ativo: Boolean(newProduct.ativo),
    };
};
module.exports = {
    postProduto,
};
