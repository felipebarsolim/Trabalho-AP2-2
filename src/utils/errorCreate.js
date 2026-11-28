const errorCreate = (message, name, statusCode) => {
    const error = new Error(message);
    error.name = name;
    error.statusCode = statusCode;
    return error;
};

module.exports = errorCreate;
