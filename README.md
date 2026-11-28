# AP2-2

A REST API for managing products and orders, with sales reporting backed by SQLite.

## Getting Started

### Prerequisites

- Node.js `26.13.0`
- npm

The required Node.js version is declared in `package.json` and `package-lock.json`.

### Install dependencies

From the project root, run:

```bash
npm install
```

### Create or recreate the database schema

From the project root, apply any pending migrations to the development database:

```bash
npx knex migrate:latest --knexfile ./knexfile.js --env development
```

This creates the schema defined by the migration files in `src/repository/migrations`. To rebuild the schema from scratch, roll back all completed migrations and apply them again:

```bash
npx knex migrate:rollback --all --knexfile ./knexfile.js --env development
npx knex migrate:latest --knexfile ./knexfile.js --env development
```

**Warning:** rebuilding the schema drops the existing `pedidos` and `produtos` tables and deletes their data.

### Populate the database with seed data

After running the migrations, populate the development database with sample products and orders:

```bash
npx knex seed:run
```

The configured seed file, [`seeder.js`](./src/repository/seeds/seeder.js), inserts seven products and six orders. Running it again replaces the existing rows: it clears `pedidos` first and then `produtos` before inserting the sample data.

The deletion order is required because `pedidos.produto_id` is a foreign key referencing `produtos.id`. Orders depend on their products, so deleting the order rows first avoids violating the foreign-key relationship. The seed then inserts products before orders for the same reason: each order must reference an existing product.

### Start the server

```bash
npm start
```

The `start` script runs `node ./src/index.js`. The API listens on port `3000`; for example, `http://localhost:3000/api/produtos`.

The development database is configured at `src/repository/database.sqlite`. Starting the server does not run migrations or seeds automatically.

## Technology Stack

- **Node.js** runs the server.
- **Express 5** provides HTTP routing and JSON request parsing.
- **SQLite** stores products and orders.
- **Knex** builds database queries and manages transactions.
- **better-sqlite3** is the SQLite driver used by Knex.
- **CommonJS** is the module system, as configured by `"type": "commonjs"` in `package.json`.

In `package.json`, Express and better-sqlite3 are listed as dependencies, while Knex is listed as a development dependency.

## Project Structure

- `src/index.js` creates the Express application, enables JSON request parsing, mounts the router, and starts the server on port `3000`.
- `src/routes/router.js` maps HTTP methods and paths to controller functions.
- `src/controllers/` handles request parameters, validation, status codes, and response bodies.
- `src/repository/database/` contains Knex queries that read and modify database records.
- `src/repository/migrations/` contains database schema migrations.
- `src/repository/seeds/` contains Knex seed files for populating the development database.
- `src/utils/` contains shared request-validation and error-creation helpers.
- `knexfile.js` configures the development SQLite database and migration/seed directories.

The separation between routes, controllers, and repositories keeps HTTP handling apart from database operations.

## API

All routes are mounted at the root and use the `/api` prefix. JSON request bodies are parsed by Express.

### Endpoint Quick Reference

#### Products

- [`GET /api/produtos`](#list-products)
- [`GET /api/produtos/:id`](#retrieve-a-product)
- [`POST /api/produtos`](#create-a-product)
- [`PUT /api/produtos/:id`](#update-a-product)
- [`DELETE /api/produtos/:id`](#delete-a-product)

#### Orders

- [`GET /api/pedidos`](#list-orders)
- [`GET /api/pedidos/:id`](#retrieve-an-order)
- [`POST /api/pedidos`](#create-an-order)

#### Sales reports

- [`GET /api/relatorios/vendas-por-categoria`](#sales-by-category)
- [`GET /api/relatorios/top-produtos`](#top-products)
- [`GET /api/relatorios/faturamento/:dataInicio/:dataFim`](#revenue-by-date-range)

### Request Lifecycle and Debugging

A request travels through the application in this order:

1. **Server and middleware — `src/index.js`:** Express receives the request on port `3000`. `express.json()` parses a JSON body before the router runs, making it available as `req.body`.
2. **Route matching — `src/routes/router.js`:** Express matches the HTTP method and URL, then calls the associated controller. Path parameters are available through `req.params`, and query-string values through `req.query`.
3. **Controller — `src/controllers/`:** The controller reads the request data, validates and converts it as needed, applies request-level business rules, and calls the relevant repository. It also handles repository results or errors and chooses the HTTP status and response body.
4. **Repository — `src/repository/database/`:** The repository performs the database operation using Knex. It returns the result to the controller or rejects with an error.
5. **Database connection — `src/repository/connection.js`:** Knex uses the development configuration in `knexfile.js` to access the SQLite database at `src/repository/database.sqlite`.
6. **Response back to the client:** The result returns from the database to the repository, then to the controller. The controller sends the response with `res.status(...).json(...)`; Express delivers the HTTP status and JSON body to the client. The router does not transform the response.

For example, `POST /api/pedidos` follows this path:

```text
Client
  -> express.json() parses the request body
  -> router.js matches POST /api/pedidos
  -> postPedidos.js validates buyer name, product ID, and quantity
  -> repository/database/pedidos/postPedidos.js starts a transaction
  -> Knex reads the product, checks availability, inserts the order,
     calculates the total from the database price, and decrements stock
  -> the created order returns through the repository to the controller
  -> controller sends HTTP 201 with a JSON response
  -> Express returns the response to the client
```

If validation or a database operation fails, follow the error instead of the success path: the error reaches the controller's `catch` block, which sends a JSON error response and the applicable HTTP status.

For debugging, step through the same order: confirm the method and URL in the router; inspect `req.params`, `req.query`, and `req.body` in the controller; check the normalized values passed to the repository; inspect the database result; then verify the controller's response status and JSON body. If execution stops between the repository call and its result, inspect the thrown or rejected database error and the controller's `catch` block.

### Error handling decision

The API is designed to return errors as JSON so clients can inspect a machine-readable response. Business-rule and validation errors are created with `errorCreate(message, name, statusCode)`, which attaches the error name and the intended HTTP status code to an `Error` object. Controllers throw these errors and catch them to return a JSON response using the associated HTTP status instead of treating a rule violation as a successful response.

A typical error response from these handlers is:

```json
{
    "error": "ValidationError",
    "message": "Invalid request data"
}
```

The HTTP status is sent in the response status line; it is not part of this JSON body.

The examples below show successful response bodies. Values are illustrative and depend on the database contents. Error responses and status codes are described in the relevant endpoint notes and may vary between controllers.

The error cases below are the ones explicitly handled by the current code. Unexpected database or runtime failures can have environment-specific messages; where possible, the examples show the controller's response shape.

Malformed JSON and requests that do not match a route can fail before reaching these controllers. They are handled by Express's default error/not-found behavior, which is not guaranteed to use the JSON formats shown here.

### Products

| Method   | Endpoint            | Purpose                     |
| -------- | ------------------- | --------------------------- |
| `GET`    | `/api/produtos`     | List products.              |
| `GET`    | `/api/produtos/:id` | Retrieve one product by ID. |
| `POST`   | `/api/produtos`     | Create a product.           |
| `PUT`    | `/api/produtos/:id` | Update a product by ID.     |
| `DELETE` | `/api/produtos/:id` | Delete a product by ID.     |

#### List products

`GET /api/produtos` accepts optional query parameters:

- `categoria`: returns products whose category exactly matches the supplied value.
- `ativos`: accepts `true` or `false` (case-insensitive) to filter by the product's active status.

These filters are included because they were required by the project assignment. They can be used independently or together. When both are supplied, a product must match both the category and active-status filters.

Examples:

- `/api/produtos?categoria=Computers`
- `/api/produtos?ativos=true`
- `/api/produtos?categoria=Computers&ativos=false`

Example response:

```json
{
    "success": "OK",
    "data": [
        {
            "id": 1,
            "nome": "Notebook",
            "categoria": "Computers",
            "preco": 2500,
            "estoque": 8,
            "ativo": 1
        }
    ]
}
```

For these raw product reads, SQLite may represent the boolean `ativo` as `1` or `0`.

##### Possible errors and how to resolve them

- **400 Bad Request — invalid `categoria`:**

    ```json
    {
        "error": "ValidationError",
        "message": "Invalid 'categoria' query. Provide one non-empty category."
    }
    ```

    Provide one non-empty category value, such as `categoria=Computers`.

- **400 Bad Request — invalid `ativos`:**

    ```json
    {
        "error": "ValidationError",
        "message": "Invalid 'ativos' query. Use true or false."
    }
    ```

    Use `ativos=true` to select active products or `ativos=false` to select inactive products.

- **404 Not Found — no products match the filters:**

    ```json
    {
        "success": "No",
        "message": "No data founded"
    }
    ```

    Check the category spelling and the requested active status, or try a less restrictive filter.

- **500 Internal Server Error — database or unexpected failure:** the controller returns a JSON object with an error name and message. Check the server log, database connection, and whether migrations have been applied.

#### Retrieve a product

`GET /api/produtos/:id` converts the path parameter to a number, checks that it is an integer, and looks up the product. A missing record returns `404`.

Example response:

```json
{
    "success": "OK",
    "data": {
        "id": 1,
        "nome": "Notebook",
        "categoria": "Computers",
        "preco": 2500,
        "estoque": 8,
        "ativo": 1
    }
}
```

##### Possible errors and how to resolve them

- **400 Bad Request — invalid ID:**

    ```json
    {
        "error": "ValidationError",
        "message": "Invalid or Empty ID"
    }
    ```

    The ID must be an integer. Send a path such as `/api/produtos/1`.

- **404 Not Found — product does not exist:**

    ```json
    {
        "success": "NO",
        "message": "ID not found in database"
    }
    ```

    Check that the ID belongs to an existing product.

- **500 Internal Server Error — database or unexpected failure:** the response uses `{"error":"ServerError","message":"Internal Error"}` when no specific error details are available. Check the server log and database/schema configuration; retry only after the underlying issue is resolved.

#### Create a product

`POST /api/produtos` expects a JSON body containing `nome`, `categoria`, `preco`, and `estoque`. The controller requires `nome` and `categoria` to be non-empty strings and requires numeric `preco` and `estoque` values greater than zero. The repository trims the product name and checks for an existing name without regard to letter case; a duplicate returns `409`.

Example:

```json
{
    "nome": "Notebook",
    "categoria": "Computers",
    "preco": 2500.0,
    "estoque": 10
}
```

Example successful response (`201 Created`):

```json
{
    "success": "OK",
    "data": {
        "id": 1,
        "nome": "Notebook",
        "categoria": "Computers",
        "preco": 2500,
        "estoque": 10,
        "ativo": true
    }
}
```

##### Possible errors and how to resolve them

- **400 Bad Request — missing body:**

    ```json
    {
        "success": "No",
        "message": "Empty body"
    }
    ```

    Send a JSON object with `Content-Type: application/json`.

- **400 Bad Request — required fields missing:** for example, if `categoria` and `estoque` are missing:

    ```json
    {
        "success": "No",
        "message": "Empty required camps: categoria, estoque"
    }
    ```

    Include `nome`, `categoria`, `preco`, and `estoque`, and do not send empty strings or `null`.

- **400 Bad Request — `nome` or `categoria` has the wrong type or contains only whitespace:**

    ```json
    {
        "success": "No",
        "message": "Nome is a required param. Insert a non-empty string"
    }
    ```

    The same response uses `"Categoria is a required param. Insert a non-empty string"` when `categoria` is invalid. Send both fields as strings containing non-whitespace characters. Empty strings are reported as missing required fields above.

- **400 Bad Request — price or stock is not numeric:**

    ```json
    {
        "success": "No",
        "message": "invalid params preco or estoque"
    }
    ```

    Send numeric values for `preco` and `estoque`.

- **400 Bad Request — `preco` is zero or negative:**

    ```json
    {
        "success": "No",
        "message": "Preco's param must be greater than 0"
    }
    ```

    Set `preco` to a number greater than zero.

- **400 Bad Request — `estoque` is zero or negative:**

    ```json
    {
        "success": "No",
        "message": "Estoque's param must be greater than 0"
    }
    ```

    Set `estoque` to a number greater than zero.

- **409 Conflict — product name already exists:**

    ```json
    {
        "success": "No",
        "message": "Product name already exists"
    }
    ```

    Choose a name not already used by another product; the repository compares names without regard to case.

- **500 Internal Server Error — database or unexpected failure:** the response is `{"success":"No","message":"<error message>"}`. Check the server log and database/schema configuration. The message depends on the underlying failure.

#### Update a product

`PUT /api/produtos/:id` accepts product fields in a JSON body. The repository selects only `nome`, `categoria`, `preco`, `estoque`, and `ativo` for updating, so unrelated fields are not written to the products table. When provided as truthy values, `preco` and `estoque` must be positive integers.

Example:

```json
{
    "nome": "New Name",
    "categoria": "New Category",
    "preco": "2400",
    "estoque": "8",
    "ativo": false
}
```

Send `ativo` as a JSON boolean (`true` or `false` without quotes). The repository does not parse boolean strings; `"false"` is stored as text by SQLite and is truthy when converted with JavaScript's `Boolean(...)`, so it can be returned as `true`.

Example successful response:

```json
{
    "success": "OK",
    "data": {
        "id": 1,
        "nome": "New Name",
        "categoria": "New Category",
        "preco": 2400,
        "estoque": 8,
        "ativo": false
    }
}
```

If the ID does not exist, the controller returns `404 Not Found` with `{"success":"NO","message":"No data Founded to Update"}`.

##### Possible errors and how to resolve them

- **400 Bad Request — missing ID:**

    ```json
    {
        "error": "RequestError",
        "message": "Invalid Id"
    }
    ```

    Include the product ID as the final path segment.

- **400 Bad Request — empty body:**

    ```json
    {
        "error": "RequestError",
        "message": "Empty body"
    }
    ```

    Send a JSON object with at least one supported field. An empty object (`{}`) currently passes this check and leaves the product unchanged if the ID exists.

- **400 Bad Request — invalid `preco`:**

    ```json
    {
        "error": "ValidationError",
        "message": "Invalid 'preco'"
    }
    ```

    When supplied as a truthy value, `preco` must convert to a positive integer. Send an integer greater than zero.

- **400 Bad Request — invalid `estoque`:**

    ```json
    {
        "error": "ValidationError",
        "message": "Invalid 'estoque'"
    }
    ```

    When supplied as a truthy value, `estoque` must convert to a positive integer. Send an integer greater than zero.

- **500 Internal Server Error — database or unexpected failure:** the controller logs the caught error and returns its name and message, falling back to `"ServerError"` and `"Internal Error"` if either is missing. For example:

    ```json
    {
        "error": "Error",
        "message": "<error message>"
    }
    ```

    A duplicate product name or an invalid value that violates a database constraint may reach this response; use a unique name and valid values, or check the server log for other causes.

#### Delete a product

`DELETE /api/produtos/:id` requires a positive integer ID. The database uses `ON DELETE RESTRICT` for the product reference in orders, and the controller reports a conflict if an order references the product. This is intentional: the client's requirement is to preserve products that have order history.

On success, this endpoint returns `204 No Content`, so there is no JSON response body. If an order references the product, the endpoint returns `409 Conflict` with:

```json
{
    "success": "No",
    "message": "Product with order foreign. Not possible to delete"
}
```

##### Possible errors and how to resolve them

- **400 Bad Request — ID is not a positive integer:**

    ```json
    {
        "success": "No",
        "message": "Invalid ID"
    }
    ```

    Use a positive integer product ID.

- **404 Not Found — product does not exist:**

    ```json
    {
        "success": "No",
        "message": "Product not found"
    }
    ```

    Check the ID before retrying.

- **409 Conflict — product has order history:** see the response above. The product is intentionally protected; keep it in the catalog rather than deleting it while orders reference it.

- **500 Internal Server Error — other database failure:** the response is

    ```json
    {
        "error": "ServerError",
        "message": "Internal Error"
    }
    ```

    Check the server log and database configuration.

### Orders

| Method | Endpoint           | Purpose                                                       |
| ------ | ------------------ | ------------------------------------------------------------- |
| `GET`  | `/api/pedidos`     | List orders, with query options in the controller/repository. |
| `GET`  | `/api/pedidos/:id` | Retrieve an order and its product details.                    |
| `POST` | `/api/pedidos`     | Create an order and reduce product stock.                     |

#### List orders

`GET /api/pedidos` accepts `limit`, `offset`, and `alunoNome` as independent optional query parameters:

- `limit`: maximum number of orders to return; defaults to `5` and must be a positive integer when provided.
- `offset`: number of orders to skip; defaults to `0` and must be a non-negative integer when provided.
- `alunoNome`: filters orders by student name; if provided, it must be a non-empty string.

You can provide any combination of these parameters. For example:

- `/api/pedidos`
- `/api/pedidos?limit=10`
- `/api/pedidos?offset=20`
- `/api/pedidos?alunoNome=John%20Doe`
- `/api/pedidos?limit=10&offset=0&alunoNome=John%20Doe`

Example successful response:

```json
{
    "success": "Ok",
    "data": [
        {
            "id": 15,
            "aluno_nome": "John Doe",
            "produto_id": 1,
            "quantidade": 2,
            "valor_total": 5000,
            "created_at": "2026-11-28 13:15:00",
            "updated_at": "2026-11-28 13:15:00"
        }
    ]
}
```

##### Possible errors and how to resolve them

- **400 Bad Request — invalid `limit`:**

    ```json
    {
        "error": "ValidationError",
        "message": "Invalid 'limit'. Use a positive integer."
    }
    ```

    Provide a positive integer, such as `limit=10`. Omit the parameter to use the default limit of `5`.

- **400 Bad Request — invalid `offset`:**

    ```json
    {
        "error": "ValidationError",
        "message": "Invalid 'offset'. Use a non-negative integer."
    }
    ```

    Provide an integer greater than or equal to zero. Omit the parameter to use the default offset of `0`.

- **400 Bad Request — invalid `alunoNome`:**

    ```json
    {
        "error": "ValidationError",
        "message": "Invalid 'alunoNome'. Use a non-empty string."
    }
    ```

    Provide one non-empty student name, or omit `alunoNome` to disable this filter.

- **404 Not Found — no orders match the request:**

    ```json
    {
        "success": "No",
        "message": "No data founded"
    }
    ```

    The query completed, but there are no orders matching the requested filters. Check that orders exist and that any `alunoNome` filter matches a stored name, or retry without filters.

#### Retrieve an order

`GET /api/pedidos/:id` validates the ID and joins the order with its product to include product details in the response. A missing order returns `404`.

Example response:

```json
{
    "success": "OK",
    "data": {
        "id": 15,
        "quantidade": 2,
        "valor_total": 5000,
        "aluno_nome": "John Doe",
        "produto_id": 1,
        "produto_nome": "Notebook"
    }
}
```

##### Possible errors and how to resolve them

- **400 Bad Request — invalid ID:**

    ```json
    {
        "error": "ValidationError",
        "message": "Invalid ID"
    }
    ```

    Use an integer ID in the path.

- **404 Not Found — order does not exist:**

    ```json
    {
        "success": "No",
        "message": "ID not Found"
    }
    ```

    Verify that the ID belongs to an existing order.

- **500 Internal Server Error — database or unexpected failure:** the response uses `{"error":"ServerError","message":"Internal error"}` if no specific message is available. Check the server log and database/schema configuration.

#### Create an order

`POST /api/pedidos` expects `alunoNome`, `produtoId`, and `quantidade`. The client must identify the purchased product by its database ID, not its name.

Example:

```json
{
    "alunoNome": "John Doe",
    "produtoId": 1,
    "quantidade": 2
}
```

This is a business decision intended to improve security and efficiency: the server can resolve the exact product record, verify its status and stock, and associate the order through the product's foreign key instead of relying on a text label.

The client also does not send the product price or purchase total. The backend reads the price from the product record and calculates `valor_total` using that price and the requested quantity. This keeps the purchase amount under server control and means the request only needs the essential details of the buyer's intent: buyer name, product ID, and quantity.

The repository uses one database transaction to check that the product exists, is active, and has enough stock, then inserts the order and decrements stock. This is an architectural decision: these steps form one business operation, so they should succeed or roll back together. Grouping the stock check and sale updates in a transaction helps avoid inconsistent inventory and sales when requests overlap or a database operation fails.

Example successful response (`201 Created`):

```json
{
    "success": "OK",
    "data": {
        "id": 15,
        "aluno_nome": "John Doe",
        "produto_id": 1,
        "quantidade": 2,
        "valor_total": 5000,
        "created_at": "2026-11-28 13:15:00",
        "updated_at": "2026-11-28 13:15:00"
    }
}
```

##### Possible errors and how to resolve them

- **400 Bad Request — required order fields are missing:**

    ```json
    {
        "error": "ValidationError",
        "message": "Empty required camps: alunoNome, produtoId, quantidade"
    }
    ```

    Send all three fields: a non-empty buyer name, the product ID, and a positive quantity. If the request has no JSON body at all, the current validator can instead throw a `TypeError` and return `500`, for example:

    ```json
    {
        "error": "TypeError",
        "message": "Cannot read properties of undefined (reading 'alunoNome')"
    }
    ```

    Send a JSON body with `Content-Type: application/json`. The server should also guard against an absent body before validating fields.

- **400 Bad Request — invalid product ID or quantity:**

    ```json
    {
        "error": "ValidationError",
        "message": "Invalid data send"
    }
    ```

    Send an integer product ID and a positive integer quantity.

- **404 Not Found — product ID does not exist:**

    ```json
    {
        "error": "ValidationError",
        "message": "Product not found"
    }
    ```

    Use the ID of an existing product.

- **400 Bad Request — insufficient stock:**

    ```json
    {
        "error": "ValidationError",
        "message": "Product without stock to sale"
    }
    ```

    Reduce the requested quantity or replenish stock before retrying.

- **400 Bad Request — product is inactive:**

    ```json
    {
        "error": "ValidationError",
        "message": "Product is not active"
    }
    ```

    Select an active product. The API does not allow an order for an inactive product.

- **500 Internal Server Error — database or unexpected failure:** the response uses the error's name and message, or `Server Error` / `Internal Error` as fallbacks. Check server logs, the database connection, and migration state. The transaction rolls back its order and stock changes when the operation fails.

### Sales reports

| Method | Endpoint                                           | Purpose                                                     |
| ------ | -------------------------------------------------- | ----------------------------------------------------------- |
| `GET`  | `/api/relatorios/vendas-por-categoria`             | Aggregate sales by product category.                        |
| `GET`  | `/api/relatorios/top-produtos`                     | Return product sales totals, optionally limited by `limit`. |
| `GET`  | `/api/relatorios/faturamento/:dataInicio/:dataFim` | Calculate revenue within a date range.                      |

#### Sales by category

`GET /api/relatorios/vendas-por-categoria` groups orders by product category and returns sold quantities and sales totals.

Example response:

```json
{
    "success": "OK",
    "data": [
        {
            "categoria": "Computers",
            "total_vendido": 5000,
            "quantidade_itens_vendidos": 2,
            "total_pedidos": 1
        }
    ]
}
```

##### Possible errors and how to resolve them

The controller returns **404 Not Found** if data do not founded:

```json
{
    "success": "NO",
    "message": "No data founded"
}
```

In the current repository, that 404 branch is unlikely because a query with no rows returns an empty array. If the result is empty, check whether any orders exist before expecting category totals.

An unexpected repository/database failure returns **500 Internal Server Error** as the JSON string:

```json
"Internal Error"
```

Check the server log, SQLite connection, and migration state.

#### Top products

`GET /api/relatorios/top-produtos` groups sales by product and accepts an optional integer `limit` (default `5` in the repository).

Example response:

```json
{
    "success": "OK",
    "data": [
        {
            "nome": "Notebook",
            "total_vendido_reais": 5000,
            "total_unidades_vendidas": 2
        }
    ]
}
```

##### Possible errors and how to resolve them

- **400 Bad Request — `limit` is not an integer:**

    ```json
    {
        "error": "ValidationError",
        "message": "Invalid limit on the URL's query"
    }
    ```

    Use an integer query value, for example `/api/relatorios/top-produtos?limit=5`.

- **500 Internal Server Error — database or unexpected failure:** the response uses `{"error":"ServerError","message":"Internal Error"}` if no specific error details are available. Check server logs and database/schema configuration.

#### Revenue by date range

`GET /api/relatorios/faturamento/:dataInicio/:dataFim` expects dates in `YYYY-MM-DD` format and validates that they are real calendar dates. Both dates are inclusive: the start is treated as `00:00:00` and the end as `23:59:59`. This was an architectural decision so API clients do not need to guess or provide the time component of an order timestamp.

Example response:

```json
{
    "success": "OK",
    "data": 5000
}
```

When there is no revenue in the requested date range, the endpoint returns `404 Not Found` with `{"success":"NO","message":"No data founded to revenue"}`.

##### Possible errors and how to resolve them

- **400 Bad Request — date format or calendar date is invalid:**

    ```json
    {
        "error": "ValidationError",
        "message": "Invalid date format. Expected YYYY-MM-DD with a valid calendar date"
    }
    ```

    Use real dates in `YYYY-MM-DD` format, such as `/api/relatorios/faturamento/2026-01-01/2026-01-31`.

- **400 Bad Request — start date is after end date:**

    ```json
    {
        "error": "ValidationError",
        "message": "Start date cannot be greater than end date"
    }
    ```

    Set `dataInicio` to the same date as or an earlier date than `dataFim`.

- **404 Not Found — no revenue in the requested range:**

    ```json
    {
        "success": "NO",
        "message": "No data founded to revenue"
    }
    ```

    Check that orders exist within the inclusive date range and that their timestamps fall on the intended dates.

- **500 Internal Server Error — database or unexpected failure:** the response uses the error's name and message, or `ServerError` / `Internal Error` as fallbacks. Check server logs, SQLite connection, and migration state.

## Current Implementation Notes

- Of the currently exposed API routes, `POST /api/pedidos` is the flow that uses an explicit transaction for the stock check, order insert, and stock decrement. Product update and product delete do not currently wrap their operations in explicit transactions.
- `GET /api/pedidos` supports any combination of optional `limit`, `offset`, and `alunoNome` parameters. Omitted pagination values default to `5` and `0`; an empty result returns `404 Not Found` with `{"success":"No","message":"No data founded"}`.
- The product-update controller checks `preco` and `estoque` only when their values are truthy, so numeric JSON `0` bypasses validation; zero stock can then fail the database constraint. The endpoint documentation describes this current behavior.
- The top-products repository currently sorts its sales-total alias in ascending order, despite the endpoint name. The returned order may therefore not represent highest sales first.
- The `test` script in `package.json` is a placeholder and does not run a test suite.

```

```
