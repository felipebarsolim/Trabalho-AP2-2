const repository = require("../repository/database/relatorios/getVendaPorCategoria");

const getRelatorioVendasPorCategoria = async (req, res) => {
    try {
        const result = await repository.getRelatorioVendasPorCategoria();
        if (!result || result.length === 0)
            return res
                .status(404)
                .json({ success: "NO", message: "No data founded" });
        return res.status(200).json({ success: "OK", data: result });
    } catch (error) {
        console.log("Error in getVendasPorCategoria.js Controller, ", error);
        return res.status(500).json("Internal Error");
    }
};

module.exports = getRelatorioVendasPorCategoria;
