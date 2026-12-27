> [!definicao]
>
> O **caminho** de uma rota aceita alguns **sinais especiais**: `:nome` para um pedaço, `*nome` para tudo dali em diante e `{ }` para uma parte opcional. A versão 5 trocou essas regras, e elas ficaram mais rígidas e previsíveis.

> [!analogia] As peças de encaixe
>
> Num brinquedo de blocos, há a peça de **um pino**, que encaixa em um buraco só. Há a **trilha flexível**, que segue até onde a pista acabar. E há a peça **opcional**, que a montagem aceita ter ou não. O caminho é a pista, e cada sinal é uma dessas peças.

```animacao
pecas-de-encaixe-express
```

## Os sinais

| Caminho | Casa com | Não casa com |
| --- | --- | --- |
| `/livros` | `/livros` e `/livros/` | `/livros/7` |
| `/livros/:id` | `/livros/7` | `/livros` e `/livros/7/capa` |
| `/voos/:de-:para` | `/voos/REC-GRU` | `/voos/REC` |
| `/arquivos/*caminho` | `/arquivos/a/b.txt` | `/arquivos` |
| `/{*resto}` | Qualquer um, inclusive `/` | |
| `/pedidos{/:id}` | `/pedidos` e `/pedidos/7` | `/pedidos/7/itens` |

```ts app.ts
import express from 'express'

const app = express()

app.get('/voos/:de-:para', (req, res) => {
  res.json(req.params)
})

app.get('/arquivos/*caminho', (req, res) => {
  res.json(req.params)
})

app.get('/pedidos{/:id}', (req, res) => {
  res.json({ id: req.params.id ?? 'todos' })
})

app.listen(3000)
```

## O curinga entrega uma lista

```bash
curl http://localhost:3000/arquivos/fotos/2026/capa.png
```

```json Resposta
{"caminho":["fotos","2026","capa.png"]}
```

Cada pedaço vira um item. Para ter o texto de volta, junte: `req.params.caminho.join('/')`.

## A parte opcional

```bash
curl http://localhost:3000/pedidos
curl http://localhost:3000/pedidos/7
```

```text Resposta
{"id":"todos"}
{"id":"7"}
```

Sem o pedaço, a chave **nem existe** em `req.params`. A barra está **dentro** das chaves de propósito: fora delas, `/pedidos` sem barra não casaria.

## O asterisco sozinho quebra

Este é o erro mais comum de quem copia código da versão 4:

```ts antigo.ts
import express from 'express'

const app = express()
app.get('*', (req, res) => {
  res.send('qualquer coisa')
})
```

```bash
node antigo.ts
```

```text Resposta resumida
PathError [TypeError]: Missing parameter name at index 1: *; visit https://git.new/pathToRegexpError for info
```

O programa nem liga. O curinga agora **precisa de nome**:

| No Express 4 | No Express 5 |
| --- | --- |
| `'*'` | `'/{*resto}'` |
| `'/arquivos/*'` | `'/arquivos/*caminho'` |
| `'/pedidos/:id?'` | `'/pedidos{/:id}'` |
| `'/livros/:id(\\d+)'` | Conferir o `id` dentro da rota |
| `'/(sobre\|contato)'` | `['/sobre', '/contato']` |

Para “qualquer endereço que sobrou”, use um [middleware no fim](/conceitos/erros-no-express), sem curinga nenhum.

## Lista e expressão regular

Vários endereços para a mesma função vão numa lista. Um padrão mais complicado aceita uma expressão regular do JavaScript:

```ts lista.ts
import express from 'express'

const app = express()

app.get(['/sobre', '/quem-somos'], (req, res) => {
  res.send('Uma biblioteca de bairro')
})

app.get(/^\/acervo\/(?<ano>\d{4})$/, (req, res) => {
  res.json({ ano: req.params.ano })
})

app.listen(3000)
```

```bash
curl http://localhost:3000/acervo/2026
```

```json Resposta
{"ano":"2026"}
```

> [!nao] Expressão regular no lugar de texto
>
> Uma expressão malfeita pode levar segundos para decidir, e trava o servidor inteiro. Prefira o caminho em texto e confira o formato dentro da rota.

> [!atencao] Sinais reservados
>
> `( ) [ ] ? + !` não podem aparecer soltos no caminho. Precisa de um deles de verdade? Ponha uma barra invertida antes, que no texto do JavaScript se escreve dobrada: `'/ata\\(1\\)'`.
