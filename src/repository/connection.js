const knex = require("knex");
const knexConfig = require("../../knexfile");
const enviroment = "development";
const connection = knex(knexConfig[enviroment]);

module.exports = connection;
