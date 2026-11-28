const repository = require("../repository/database/produtos/postProdutos");
const errorCreate = require("../utils/errorCreate");
const validateBodyRequest = require("../utils/validateBodyRequest");

const postProduto = async (req, res) => {
    try {
        const data = req.body;
        if (!data) {
            const error = errorCreate("Empty body", "BodyError", 400);
            throw error;
        }

        validateBodyRequest(data, "nome", "categoria", "preco", "estoque");

        const preco = Number(data.preco);
        const estoque = Number(data.estoque);

        if (typeof data.nome !== "string" || data.nome.trim() === "")
            throw errorCreate(
                "Nome is a required param. Insert a non-empty string",
                "ValidationError",
                400,
            );
        if (typeof data.categoria !== "string" || data.categoria.trim() === "")
            throw errorCreate(
                "Categoria is a required param. Insert a non-empty string",
                "ValidationError",
                400,
            );

        if (Number.isNaN(preco) || Number.isNaN(estoque)) {
            throw errorCreate(
                "invalid params preco or estoque",
                "ValidationError",
                400,
            );
        }
        if (preco <= 0)
            throw errorCreate(
                "Preco's param must be greater than 0",
                "ValidationError",
                400,
            );

        if (estoque <= 0)
            throw errorCreate(
                "Estoque's param must be greater than 0",
                "ValidationError",
                400,
            );

        const newProduct = await repository.postProduto({
            nome: data.nome,
            categoria: data.categoria,
            preco: data.preco,
            estoque: data.estoque,
        });

        return res.status(201).json({ success: "OK", data: newProduct });
    } catch (error) {
        console.log("controller postProduto.js error, ", error);
        return res
            .status(error.statusCode || 500)
            .json({
                error: error.name || "ServerError",
                message: error.message || "Internal Error",
            });
    }
};

module.exports = postProduto;
