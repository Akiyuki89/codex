## O que vamos montar

> [!definicao]
>
> Um **CRUD completo com Express**, juntando o que o módulo mostrou até aqui: rotas, corpo da requisição, validação e status HTTP corretos.

O exemplo guarda os dados **em memória**, sem banco. Assim, você copia, cola e roda na hora, com foco na lógica.

```bash
npm init -y
npm install express
```

## O código — CRUD de usuários

```js server.js
const express = require("express");
const app = express();

// Lê o JSON do corpo e coloca em req.body
app.use(express.json());

// "Banco de dados" em memória
const users = [{ id: 1, name: "Ana", role: "Tech Lead" }];
let proximoId = 2;

const buscar = (id) => users.find((user) => user.id === Number(id));

// No Express 5, req.body é undefined quando não há corpo
const validar = (corpo) => {
  const { name, role } = corpo ?? {};
  return name && role ? { name, role } : null;
};

// CREATE: 201 Created
app.post("/users", (req, res) => {
  const dados = validar(req.body);
  if (!dados) return res.status(400).json({ erro: "name e role são obrigatórios" });

  const user = { id: proximoId++, ...dados };
  users.push(user);
  res.status(201).location(`/users/${user.id}`).json(user);
});

// READ: 200 OK
app.get("/users", (req, res) => {
  res.json(users);
});

// READ de um item: 200 OK ou 404 Not Found
app.get("/users/:id", (req, res) => {
  const user = buscar(req.params.id);
  if (!user) return res.status(404).json({ erro: "Usuário não encontrado" });

  res.json(user);
});

// UPDATE: o PUT substitui o recurso inteiro
app.put("/users/:id", (req, res) => {
  const user = buscar(req.params.id);
  if (!user) return res.status(404).json({ erro: "Usuário não encontrado" });

  const dados = validar(req.body);
  if (!dados) return res.status(400).json({ erro: "name e role são obrigatórios" });

  Object.assign(user, dados); // o id continua o mesmo
  res.json(user);
});

// DELETE: 204 No Content
app.delete("/users/:id", (req, res) => {
  const user = buscar(req.params.id);
  if (!user) return res.status(404).json({ erro: "Usuário não encontrado" });

  users.splice(users.indexOf(user), 1);
  res.status(204).end();
});

app.listen(3000, () => console.log("http://localhost:3000/users"));
```

## Testando

```bash
# cria
curl -X POST localhost:3000/users -H "Content-Type: application/json" \
  -d '{"name":"Bia","role":"Dev"}'
# {"id":2,"name":"Bia","role":"Dev"}

# apaga e mostra só o status
curl -X DELETE localhost:3000/users/2 -o /dev/null -w "%{http_code}\n"
# 204
```

## O que torna este código profissional

### 1. Status com significado

Não devolvemos `200` para tudo. `201` indica criação e `204`, sucesso sem corpo. `400` é erro de quem enviou, e `404`, recurso inexistente. Assim, qualquer cliente entende o que houve sem ler a mensagem.

### 2. Falhar cedo

O erro é verificado primeiro e a função retorna na hora. Isso evita o “else hell”, com vários `else` aninhados.

### 3. Converter o id

`req.params.id` é sempre **string**, e `"1" === 1` é falso. Preferimos `Number()` ao `parseInt()`, porque `parseInt("1abc")` devolve `1` e aceitaria um id errado.

### 4. Escolher os campos

Só `name` e `role` entram no usuário. Usar `{ ...req.body }` direto deixaria o cliente enviar campos que não deveria, como `isAdmin: true`. O nome dessa falha é **mass assignment**.

### 5. PUT não é PATCH

O `PUT` substitui o recurso, então exige todos os campos. Para mudar só um, use `PATCH`.

---

## O que falta para produção

- **Banco de dados:** aqui tudo se perde quando o processo reinicia.
- **Validação de verdade:** tipos, tamanhos e formatos, com Zod, por exemplo.
- **Autenticação e autorização:** hoje, qualquer pessoa apaga qualquer usuário.
- **Paginação:** `GET /users` devolve a lista inteira.
- **Testes:** é o assunto do último tópico deste módulo.
