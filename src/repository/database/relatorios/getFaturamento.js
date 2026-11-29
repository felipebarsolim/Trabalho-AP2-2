const db = require("../../connection");

const normalizeStartDate = (dateStr) => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return `${dateStr} 00:00:00`;
  }
  return dateStr;
};

const normalizeEndDate = (dateStr) => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return `${dateStr} 23:59:59`;
  }
  return dateStr;
};

const getFaturamento = async (dataInicio, dataFim) => {
  const inicio = normalizeStartDate(String(dataInicio).trim());
  const fim = normalizeEndDate(String(dataFim).trim());

  const result = await db("pedidos")
    .whereBetween("pedidos.created_at", [inicio, fim])
    .sum({ faturamento_total: "pedidos.valor_total" })
    .count({ total_pedidos: "pedidos.id" })
    .first();

  const faturamentoTotal = Number(
    (Number(result?.faturamento_total) || 0).toFixed(2),
  );
  const totalPedidos = Number(result?.total_pedidos) || 0;

  return {
    periodo: {
      data_inicio: String(dataInicio).trim(),
      data_fim: String(dataFim).trim(),
    },
    total_pedidos: totalPedidos,
    faturamento_total: faturamentoTotal,
  };
};

module.exports = {
  getFaturamento,
};