const db = require("../../connection");

const deleteProduto = async (id) => {
    const deletedLines = await db("produtos").where({ id }).del();
    return deletedLines > 0;
};

module.exports = {
    deleteProduto,
};
