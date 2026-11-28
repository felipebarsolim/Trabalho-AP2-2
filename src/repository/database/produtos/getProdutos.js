const db = require("../../connection");

const getAll = async () => {
    return await db("produtos").select("*");
};

const getProdutosById = async (id) => {
    return await db("produtos").where({ id }).first();
};

const getWithFilters = async (categoria, ativo) => {
    const query = db("produtos").select("*");

    if (categoria !== undefined) {
        query.where("categoria", categoria);
    }
    if (ativo !== undefined) {
        query.where("ativo", ativo);
    }

    return await query;
};

module.exports = {
    getAll,
    getWithFilters,
    getProdutosById,
};
