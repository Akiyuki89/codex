> [!definicao]
>
> Um **Router** é um **grupo de rotas** que pode ser criado em um arquivo separado e **encaixado** no `app` com um começo de endereço em comum.

> [!analogia] As gavetas da cômoda
>
> Uma cômoda sem gavetas é uma caixa: meia, camisa e cobertor no mesmo monte. Com gavetas, cada assunto tem a sua. Você tira a gaveta inteira, arruma na cama e **encaixa de volta**. O Router é a gaveta, e o prefixo é a etiqueta na frente dela.

```animacao
gavetas-da-comoda-express
```

## O problema

Com cinco assuntos e cinco rotas cada, o `app.ts` tem vinte e cinco funções. Todos mexem nele, e ninguém acha nada.

## Uma gaveta por assunto

```ts livros.rotas.ts
import { Router } from 'express'

export const rotasDeLivros = Router()

rotasDeLivros.get('/', (req, res) => {
  res.json([{ id: 1, titulo: 'Torto Arado' }])
})

rotasDeLivros.get('/:id', (req, res) => {
  res.json({ id: Number(req.params.id), titulo: 'Torto Arado' })
})
```

```ts app.ts
import express from 'express'
import { rotasDeLivros } from './livros.rotas.ts'

const app = express()

app.use('/livros', rotasDeLivros)

app.listen(3000)
```

O arquivo das rotas **não repete** `/livros`. O endereço final é a soma:

| No `app.use` | No Router | Endereço |
| --- | --- | --- |
| `/livros` | `/` | `/livros` |
| `/livros` | `/:id` | `/livros/7` |

```bash
curl http://localhost:3000/livros/7
```

```json Resposta
{"id":7,"titulo":"Torto Arado"}
```

Quer mudar tudo para `/acervo`? É **uma palavra**, em um lugar.

## Regras só daquele grupo

Um [middleware](/conceitos/middleware-do-express) posto no Router vale só para as rotas dele:

```ts admin.rotas.ts
import { Router } from 'express'

export const rotasDeAdmin = Router()

rotasDeAdmin.use((req, res, next) => {
  if (req.get('X-Cracha') === 'diretoria') {
    next()
    return
  }
  res.status(403).json({ erro: 'Só para a diretoria' })
})

rotasDeAdmin.get('/relatorio', (req, res) => {
  res.json({ emprestimos: 12 })
})
```

```bash
curl http://localhost:3000/admin/relatorio
```

```json Resposta
{"erro":"Só para a diretoria"}
```

Nenhuma rota nova desse arquivo fica de fora da regra. É a forma mais segura de proteger uma área: na entrada, e não em cada porta. O crachá do exemplo é só ilustração. O jeito certo está em [autorização](/conceitos/autorizacao-no-express).

## Gaveta dentro de gaveta

As avaliações pertencem a um livro: `/livros/7/avaliacoes`. O Router de dentro precisa saber **qual livro**:

```ts avaliacoes.ts
import express, { Router } from 'express'

const rotasDeAvaliacoes = Router({ mergeParams: true })

rotasDeAvaliacoes.get('/', (req, res) => {
  const { livroId } = req.params as { livroId: string }
  res.json({ livro: Number(livroId), avaliacoes: [] })
})

const app = express()
app.use('/livros/:livroId/avaliacoes', rotasDeAvaliacoes)
app.listen(3000)
```

```bash
curl http://localhost:3000/livros/7/avaliacoes
```

```json Resposta
{"livro":7,"avaliacoes":[]}
```

Sem o `mergeParams: true`, o `req.params` do grupo viria **vazio**. O `as` é necessário porque, visto daquele arquivo, o endereço `'/'` não tem parâmetro nenhum.

## Onde estou?

Dentro do grupo, três propriedades contam a história de `/livros/7?ordem=ano`:

| Propriedade | Valor |
| --- | --- |
| `req.baseUrl` | `/livros` |
| `req.path` | `/7` |
| `req.originalUrl` | `/livros/7?ordem=ano` |

Para registrar o endereço completo em [logs](/conceitos/logs-no-express), use sempre o `originalUrl`.

> [!atencao] Quando criar o segundo Router
>
> Quando o assunto muda, e não quando o arquivo enche. “Livros” e “leitores” são gavetas diferentes desde o primeiro dia.
