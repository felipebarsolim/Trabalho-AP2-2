const express = require("express");
const getProdutos = require("../controllers/getProdutos");
const getProdutosById = require("../controllers/getProdutosById");
const postProduto = require("../controllers/postProduto");
const updateProdutoById = require("../controllers/updateProdutoById");
const deleteProduto = require("../controllers/deleteProduto");

const getPedidos = require("../controllers/getPedidos");
const getPedidosById = require("../controllers/getPedidosById");
const postPedido = require("../controllers/postPedidos");
// TODO: adicionar controller de deletar pedido quando criado:
// const deletePedido = require("../controllers/deletePedido");

const getRelatorioVendasPorCategoria = require("../controllers/getRelatorioVendaPorCategoria");
const getTopProdutos = require("../controllers/getTopProdutos");
const getFaturamento = require("../controllers/getFaturamento");

const router = express.Router();

// Produtos
router.get("/api/produtos", getProdutos);
router.get("/api/produtos/:id", getProdutosById);
router.post("/api/produtos", postProduto);
router.put("/api/produtos/:id", updateProdutoById);
router.delete("/api/produtos/:id", deleteProduto);

// Pedidos
router.get("/api/pedidos", getPedidos);
router.get("/api/pedidos/:id", getPedidosById);
router.post("/api/pedidos", postPedido);
// router.delete("/api/pedidos/:id", deletePedido);

// Relatórios
router.get("/api/relatorios/vendas-por-categoria", getRelatorioVendasPorCategoria);
router.get("/api/relatorios/top-produtos", getTopProdutos);
router.get("/api/relatorios/faturamento", getFaturamento);
router.get("/api/relatorios/faturamento/:dataInicio/:dataFim", getFaturamento);

module.exports = router;