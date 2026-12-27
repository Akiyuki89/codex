> [!definicao]
>
> Um **parâmetro de rota** é uma parte do caminho que **varia**. Você marca com dois-pontos, como em `/livros/:id`, e lê o que veio em **`req.params`**.

> [!analogia] O formulário com lacuna
>
> “Eu, ________, autorizo a retirada.” O texto é impresso uma vez, e cada pessoa preenche a **lacuna**. A rota é o impresso. `/livros/7` e `/livros/42` são o mesmo formulário com lacunas diferentes, e o nome da lacuna é `id`.

```animacao
formulario-com-lacuna-express
```

## Ler o parâmetro

```ts app.ts
import express from 'express'

const app = express()

const livros = [
  { id: 1, titulo: 'Torto Arado' },
  { id: 2, titulo: 'Vidas Secas' },
]

app.get('/livros/:id', (req, res) => {
  const livro = livros.find((l) => l.id === Number(req.params.id))

  if (!livro) {
    res.status(404).json({ erro: 'Livro não encontrado' })
    return
  }
  res.json(livro)
})

app.listen(3000)
```

```bash
curl http://localhost:3000/livros/2
```

```json Resposta
{"id":2,"titulo":"Vidas Secas"}
```

## Tudo chega como texto

O endereço é um texto, então `req.params.id` é `"2"`, com aspas. Compare sem converter, e nada é encontrado: `2 === "2"` é falso.

Converter tem uma pegadinha:

```ts converter.ts
console.log(Number('2'), Number('abc'), Number('2.5'), Number('-1'))
console.log(Number.parseInt('2abc', 10))
```

```bash
node converter.ts
```

```text Resposta
2 NaN 2.5 -1
2
```

`abc` vira `NaN` (*not a number*), e `2.5` passa como se fosse um número de livro. O `parseInt` é pior: aceita `2abc`. Confira o que veio:

```ts numero.ts
export function lerId(texto: string): number | null {
  const id = Number(texto)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}
```

Quando houver muitos campos, uma biblioteca de [validação](/conceitos/validacao-no-express) faz isso por você.

## Mais de um

```ts Dois parâmetros
app.get('/leitores/:leitor/emprestimos/:emprestimo', (req, res) => {
  res.json(req.params)
})
```

```bash
curl http://localhost:3000/leitores/ana/emprestimos/15
```

```json Resposta
{"leitor":"ana","emprestimo":"15"}
```

O nome depois dos dois-pontos vira o nome da chave. Letras especiais chegam decodificadas: `/leitores/jo%C3%A3o` entrega `joão`.

## Parâmetro ou query?

| Você quer | Use | Exemplo |
| --- | --- | --- |
| **Uma** coisa específica | Parâmetro de rota | `/livros/7` |
| **Filtrar** ou ordenar várias | [Query string](/conceitos/query-string-no-express) | `/livros?autor=graciliano` |

Tire o parâmetro da frase. Se ela perde o sentido (“qual livro?”), é parâmetro de rota. Se continua valendo (“todos os livros”), é query.

## app.param: a conferência num lugar só

Várias rotas usam `:id`? O `app.param` roda **uma vez** antes de todas elas:

```ts com-param.ts
import express from 'express'

const app = express()

app.param('id', (req, res, next, valor) => {
  if (/^\d+$/.test(valor)) {
    next()
    return
  }
  res.status(400).json({ erro: 'O id precisa ser um número' })
})

app.get('/livros/:id', (req, res) => {
  res.json({ id: Number(req.params.id) })
})

app.listen(3000)
```

```bash
curl http://localhost:3000/livros/abc
```

```json Resposta
{"erro":"O id precisa ser um número"}
```

> [!atencao] Endereço malfeito
>
> Um pedido como `/livros/%ZZ` não pode ser decodificado. O Express responde **400** antes de chegar à sua função, e você não precisa se preparar para isso.
