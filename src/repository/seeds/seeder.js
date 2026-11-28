/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.seed = async function (knex) {
    await knex("pedidos").del();
    await knex("produtos").del();

    await knex("produtos").insert([
        {
            id: 1,
            nome: "Livro de Artes",
            categoria: "livros",
            preco: 49.99,
            estoque: 10,
        },
        {
            id: 2,
            nome: "Livro de Biologia",
            categoria: "livros",
            preco: 39.99,
            estoque: 12,
        },
        {
            id: 3,
            nome: "Livro de Matemática",
            categoria: "livros",
            preco: 62.99,
            estoque: 6,
        },
        {
            id: 4,
            nome: "Livro de Geografia",
            categoria: "livros",
            preco: 49.99,
            estoque: 4,
        },
        {
            id: 5,
            nome: "Livro de Programação",
            categoria: "livros",
            preco: 81.99,
            estoque: 5,
        },
        {
            id: 6,
            nome: "Enroladinho",
            categoria: "alimentos",
            preco: 10.99,
            estoque: 30,
        },
        {
            id: 7,
            nome: "Coxinha",
            categoria: "alimentos",
            preco: 9.99,
            estoque: 10,
        },
    ]);

    await knex("pedidos").insert([
        {
            aluno_nome: "Felipe",
            produto_id: 2,
            quantidade: 2,
            valor_total: 79.98,
            created_at: "2026-10-09 13:09:55",
            updated_at: "2026-10-09 13:09:55",
        },
        {
            aluno_nome: "Gabriel",
            produto_id: 3,
            quantidade: 2,
            valor_total: 125.98,
            created_at: "2026-10-15 13:09:55",
            updated_at: "2026-10-15 13:09:55",
        },
        {
            aluno_nome: "Felipe",
            produto_id: 5,
            quantidade: 2,
            valor_total: 163.98,
            created_at: "2026-11-03 13:09:55",
            updated_at: "2026-11-03 13:09:55",
        },
        {
            aluno_nome: "Henrique",
            produto_id: 1,
            quantidade: 2,
            valor_total: 99.98,
            created_at: "2026-09-09 13:09:55",
            updated_at: "2026-09-09 13:09:55",
        },
        {
            aluno_nome: "Fernanda",
            produto_id: 5,
            quantidade: 2,
            valor_total: 163.98,
            created_at: "2026-09-23 13:09:55",
            updated_at: "2026-09-23 13:09:55",
        },
        {
            aluno_nome: "Gabriel",
            produto_id: 5,
            quantidade: 2,
            valor_total: 163.98,
            created_at: "2026-09-23 13:09:55",
            updated_at: "2026-09-23 13:09:55",
        },
    ]);
};
