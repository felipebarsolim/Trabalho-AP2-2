const getProdutos = require("../controllers/getProdutos");
const getProdutosById = require("../controllers/getProdutosById");
const express = require("express");
const postProduto = require("../controllers/postProduto");
const updateProdutoById = require("../controllers/updateProdutoById");
const deleteProduto = require("../controllers/deleteProduto");
const getPedidos = require("../controllers/getPedidos");
const postPedido = require("../controllers/postPedidos");
const getPedidosById = require("../controllers/getPedidosById");
const getRelatorioVendasPorCategoria = require("../controllers/getRelatorioVendaPorCategoria");
const getTopProdutos = require("../controllers/getTopProdutos");
const getFaturamento = require("../controllers/getFaturamento");
const router = express.Router();

router.get("/api/produtos", async (req, res) => {
    return await getProdutos(req, res);
});

router.get("/api/produtos/:id", async (req, res) => {
    return await getProdutosById(req, res);
});

router.get("/api/pedidos", async (req, res) => {
    return await getPedidos(req, res);
});

router.get("/api/pedidos/:id", async (req, res) => {
    return await getPedidosById(req, res);
});

router.get("/api/relatorios/vendas-por-categoria", async (req, res) => {
    return await getRelatorioVendasPorCategoria(req, res);
});

router.get("/api/relatorios/top-produtos", async (req, res) => {
    return await getTopProdutos(req, res);
});

router.get(
    "/api/relatorios/faturamento/:dataInicio/:dataFim",
    async (req, res) => {
        return await getFaturamento(req, res);
    },
);

router.post("/api/produtos", async (req, res) => {
    return await postProduto(req, res);
});

router.post("/api/pedidos", async (req, res) => {
    return await postPedido(req, res);
});

router.put("/api/produtos/:id", async (req, res) => {
    return await updateProdutoById(req, res);
});

router.delete("/api/produtos/:id", async (req, res) => {
    return await deleteProduto(req, res);
});

module.exports = router;
