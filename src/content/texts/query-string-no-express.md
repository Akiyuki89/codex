> [!definicao]
>
> A **query string** é a parte do endereço que vem depois do **`?`**, em pares `chave=valor` separados por `&`. O Express a transforma em um objeto, o **`req.query`**.

> [!analogia] O pedido no balcão da lanchonete
>
> “Um suco.” Esse é o pedido. “**Sem gelo, de laranja, grande**.” Esses são os detalhes. Sem eles, o pedido continua valendo, e você recebe o suco padrão. A query é a parte dos detalhes: opcional, em qualquer ordem, e muda o jeito da resposta.

```animacao
suco-sem-gelo-express
```

## Ler os detalhes

```ts app.ts
import express from 'express'

const app = express()

const livros = [
  { titulo: 'Vidas Secas', autor: 'Graciliano Ramos' },
  { titulo: 'São Bernardo', autor: 'Graciliano Ramos' },
  { titulo: 'Torto Arado', autor: 'Itamar Vieira Junior' },
]

app.get('/livros', (req, res) => {
  const autor = String(req.query.autor ?? '').toLowerCase()
  const limite = Number(req.query.limite ?? 10)

  const achados = livros.filter((l) => l.autor.toLowerCase().includes(autor))
  res.json(achados.slice(0, limite))
})

app.get('/ver-query', (req, res) => {
  res.json(req.query)
})

app.listen(3000)
```

```bash
curl 'http://localhost:3000/livros?autor=graciliano&limite=1'
```

```json Resposta
[{"titulo":"Vidas Secas","autor":"Graciliano Ramos"}]
```

As **aspas** no comando são necessárias: sem elas, o terminal entende o `&` como outra coisa. O caminho da rota continua sendo `/livros`: a query **não faz parte dele**.

O `??` dá o valor padrão quando a chave não veio.

## O que chega de verdade

```bash
curl 'http://localhost:3000/ver-query?limite=5&novo=true&tag=conto&tag=nordeste&vazio='
```

```json Resposta
{"limite":"5","novo":"true","tag":["conto","nordeste"],"vazio":""}
```

- **Tudo é texto.** O `5` e o `true` são `"5"` e `"true"`.
- **Chave repetida vira lista.** Uma `tag` só seria texto. Duas são uma lista.
- **Chave vazia é texto vazio**, e isso não é o mesmo que ausente.

O segundo item derruba muito servidor. Seu código chama `req.query.autor.toLowerCase()`, alguém manda `?autor=a&autor=b`, e lista não tem `toLowerCase`. O `String(…)` do exemplo evita a queda. O certo mesmo é [validar](/conceitos/middleware-de-validacao-no-express).

## Colchetes

Certos programas mandam `?filtro[ano]=1938`. O leitor padrão do Express 5, o `simple`, não interpreta os colchetes:

```bash
curl -g 'http://localhost:3000/ver-query?filtro[ano]=1938'
```

```json Resposta
{"filtro[ano]":"1938"}
```

Se você precisa do objeto montado, ligue o leitor completo, que era o padrão na versão 4:

```ts estendido.ts
import express from 'express'

const app = express()
app.set('query parser', 'extended')

app.get('/ver-query', (req, res) => {
  res.json(req.query)
})

app.listen(3000)
```

```bash
curl -g 'http://localhost:3000/ver-query?filtro[ano]=1938'
```

```json Resposta
{"filtro":{"ano":"1938"}}
```

Ligue só se precisar. Com ele, um valor que você esperava como texto pode chegar como **objeto**, e isso já abriu falhas em consultas a banco.

## Quando usar

> [!sim] Bom para
>
> Filtro, ordenação, [página](/conceitos/paginacao-no-express) e busca. O endereço pode ser salvo e compartilhado, e abre igual.

> [!nao] Nunca para segredo
>
> Senha e token na query vão parar no histórico do navegador, nos logs e nos relatórios de acesso.

> [!atencao] Só de leitura
>
> No Express 5, `req.query` é recalculado a cada leitura. Escrever `req.query.pagina = 1` não tem efeito. Guarde o valor tratado em uma variável, ou em [res.locals](/conceitos/dados-entre-middlewares-no-express).
