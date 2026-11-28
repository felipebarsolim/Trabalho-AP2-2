const db = require("../../connection");

const updateProdutoById = async (id, data) => {
    const defaultCamp = ["nome", "categoria", "preco", "estoque", "ativo"];
    const toUpdate = {};

    for (const camp of defaultCamp) {
        if (data[camp] !== undefined) {
            toUpdate[camp] = data[camp];
        }
    }

    if (Object.keys(toUpdate).length === 0) {
        return await db("produtos").where({ id }).first();
    }

    const affectedLines = await db("produtos").where({ id }).update(toUpdate);

    if (affectedLines === 0) return null;

    const updatedProduct = await db("produtos").where({ id }).first();
    return {
        ...updatedProduct,
        ativo: Boolean(updatedProduct.ativo),
    };
};

module.exports = {
    updateProdutoById,
};
