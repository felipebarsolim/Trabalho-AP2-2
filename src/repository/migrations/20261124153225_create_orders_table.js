/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema
        .createTable("produtos", function (table) {
            table.increments("id").primary();
            table.string("nome", 80).notNullable().unique();
            table.string("categoria", 30).notNullable();
            table.decimal("preco", 8, 2).notNullable();
            table.integer("estoque").notNullable().checkPositive();
            table.boolean("ativo").defaultTo(true);
        })
        .createTable("pedidos", function (table) {
            table.increments("id").primary();
            table.string("aluno_nome", 100).notNullable();
            table
                .integer("produto_id")
                .unsigned()
                .notNullable()
                .references("id")
                .inTable("produtos")
                .onDelete("RESTRICT")
                .onUpdate("CASCADE");
            table.integer("quantidade").notNullable().checkPositive();
            table.decimal("valor_total", 8, 2).notNullable();
            table.timestamps(true, true);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema
        .dropTableIfExists("pedidos")
        .dropTableIfExists("produtos");
};
