const errorCreate = require("./errorCreate");

const validateBodyRequest = (body, ...params) => {
    const falt = params.filter((p) => {
        const value = body[p];
        return value === undefined || value === null || value === "";
    });

    if (falt.length > 0) {
        const error = errorCreate(
            `Campos obrigatórios ausentes: ${falt.join(", ")}.`,
            "ValidationError",
            400,
        );
        throw error;
    }
};

module.exports = validateBodyRequest;
