> [!definicao]
>
> O **Express 5** saiu em 2024, dez anos depois do 4. A ideia é a mesma. O que mudou foi a **escrita de alguns caminhos**, a saída de funções antigas e o tratamento de erros em `async`. O 4 recebe só correções, e tem fim previsto para **dezembro de 2027**.

> [!analogia] O dia em que a mão da rua mudou
>
> Uma cidade decide que os carros passam para o **outro lado**. O carro é o mesmo, dirigir é o mesmo. Meses antes, as placas novas já estão lá, **cobertas**. No dia, quem leu as placas passa tranquilo. O perigo não é a rua fechada, que todos veem. É o **cruzamento sem placa**.

```animacao
mao-da-rua-mudou-express
```

## Primeiro, ouça o Express 4

A última versão 4 **avisa** o que vai sumir. Atualize para ela, use o sistema e leia o terminal:

```bash
npm install express@4
node server.js
```

```text Exemplos de avisos
express deprecated res.json(obj, status): Use res.status(status).json(obj) instead
express deprecated res.location("back"): use res.location(req.get("Referrer") || "/")
express deprecated req.param(name): Use req.params, req.body, or req.query instead
```

Cada aviso traz o arquivo e a linha. Corrija todos **ainda no 4**. Depois instale o 5. Há também um programa que faz as trocas mais mecânicas:

```bash
npx codemod@latest @expressjs/v5-migration-recipe
npm install express@5
npm install --save-dev @types/express@5
```

## O que quebra na hora

Estas você descobre ao ligar o programa ou no primeiro pedido:

| Antes | Agora |
| --- | --- |
| `app.get('*', …)` | `app.get('/{*tudo}', …)` |
| `/livros/:id?` | `/livros{/:id}` |
| `/:pagina(\\d+)` | `/:pagina`, e confira o número na [validação](/conceitos/parametros-de-rota-no-express) |
| `app.del()` | `app.delete()` |
| `req.param('x')` | `req.params.x`, `req.query.x` ou `req.body.x` |
| `res.redirect(url, 301)` | `res.redirect(301, url)` |
| `res.sendfile()` | `res.sendFile()` |
| `res.status('201')` | `res.status(201)`, só número |
| `req.query = …` | Só leitura. Guarde em `res.locals` |

## O que muda calado

Estas não dão erro. O programa roda e responde **outra coisa**. Veja o mesmo código nas duas versões:

| Código | Express 4 | Express 5 |
| --- | --- | --- |
| `res.json({ ok: true }, 201)` | Status 201 | Status **200** |
| `res.send(204)` | Status 204, sem corpo | Status **200**, com o texto `204` |
| `res.redirect('back')` | Volta à página anterior | Vai para um endereço chamado **`back`** |
| `/?a[b]=1` | `{"a":{"b":"1"}}` | `{"a[b]":"1"}` |
| `req.body` quando o pedido vem sem corpo | `{}` | `undefined` |
| `express.urlencoded()` | `extended: true` | `extended: false` |
| `req.host` | Sem a porta | **Com** a porta |

Procure cada uma no projeto, com a busca do editor. Se você depende dos colchetes na query, `app.set('query parser', 'extended')` devolve o jeito antigo.

## O que você pode apagar

```js Não precisa mais
// antes: embrulhar toda rota async para o erro não se perder
const embrulhar = (fn) => (req, res, next) => fn(req, res, next).catch(next)
```

Uma promessa rejeitada agora [vai ao tratador](/conceitos/erros-assincronos-no-express). Tire o `embrulhar`, os pacotes `express-async-handler` e `express-async-errors`, e os `try` que só chamavam `next(erro)`.

## A ordem do trabalho

**Sem susto**

```fluxo
Tenha testes das rotas principais
Atualize o Node e o último Express 4
Zere os avisos do terminal
Procure as mudanças caladas
Instale o 5 e rode os testes
Publique para poucos e olhe os erros
```

> [!nao] Trocar a versão numa sexta à tarde, sem testes
>
> Um 201 que virou 200 não aparece no terminal. Aparece no aplicativo de alguém, na segunda. Se não há [testes](/conceitos/testes-no-express), escreva os das rotas principais **antes**, ainda no 4.

> [!atencao] E os seus middlewares?
>
> Quase todos os pacotes de Express 4 funcionam no 5, porque a assinatura `(req, res, next)` não mudou. Os que falham costumam ser os que **escrevem** em `req.query`. Procure uma versão nova deles.
