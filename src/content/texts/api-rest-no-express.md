> [!definicao]
>
> Uma **API REST** organiza os endereços por **coisas** (livros, leitores) e usa os **métodos** do HTTP como ações. O valor está na **previsão**: quem viu `/livros` acerta como `/leitores` funciona, sem ler nada.

> [!analogia] Os botões do controle remoto
>
> Ligar, volume, canal. Você pega o controle de **outra televisão** e já sabe usar, porque os botões são **os mesmos**. Ninguém inventa um botão “aumentar volume da sala”. Muda o aparelho, e as ações continuam iguais.

```animacao
botoes-do-controle-express
```

## O mapa

| Quero | Pedido | Resposta |
| --- | --- | --- |
| Listar | `GET /livros` | `200` com a lista |
| Ver um | `GET /livros/7` | `200`, ou `404` |
| Criar | `POST /livros` | `201`, com `Location` |
| Mudar uma parte | `PATCH /livros/7` | `200` com o livro |
| Trocar inteiro | `PUT /livros/7` | `200` com o livro |
| Apagar | `DELETE /livros/7` | `204`, sem corpo |

## Escolher os nomes

| Evite | Prefira | Por quê |
| --- | --- | --- |
| `/criarLivro` | `POST /livros` | A ação já está no método |
| `/livro/7` | `/livros/7` | Um nome só, no plural |
| `/leitores/7/emprestimos/3/livro/9` | `/livros/9` | Um nível de parentesco basta |
| `/livros/7/desativar` por `GET` | `PATCH /livros/7` | [GET nunca muda dados](/conceitos/csrf-no-express) |

Algumas ações não são criar nem apagar. Renovar um empréstimo é uma. Nesse caso, um verbo no fim, com `POST`, é honesto: `POST /emprestimos/3/renovar`.

## PUT ou PATCH

O `PATCH` leva **só o que mudou**. Com o [Zod](/conceitos/validacao-no-express), o `.partial()` torna tudo opcional:

```ts livros.rotas.ts
import { Router } from 'express'
import { z } from 'zod'

interface Livro {
  id: number
  titulo: string
  ano: number | null
  custo: number
}

const livros: Livro[] = [{ id: 1, titulo: 'Torto Arado', ano: 2018, custo: 32.5 }]

const NovoLivro = z.strictObject({
  titulo: z.string().trim().min(1),
  ano: z.int().nullable(),
})
const MudancaDeLivro = NovoLivro.partial()

// o que sai para o mundo: escolhido à mão
const paraFora = ({ id, titulo, ano }: Livro) => ({ id, titulo, ano })

export const rotasDeLivros = Router()

rotasDeLivros.post('/', (req, res) => {
  const livro = { id: livros.length + 1, custo: 0, ...NovoLivro.parse(req.body) }
  livros.push(livro)
  res.status(201).location(`/livros/${livro.id}`).json(paraFora(livro))
})

rotasDeLivros.patch('/:id', (req, res) => {
  const livro = livros.find((l) => l.id === Number(req.params.id))
  if (!livro) {
    res.status(404).json({ erro: 'Livro não encontrado' })
    return
  }
  Object.assign(livro, MudancaDeLivro.parse(req.body))
  res.json(paraFora(livro))
})
```

```bash
curl -i http://localhost:3000/livros -H 'Content-Type: application/json' \
  -d '{"titulo":"Vidas Secas","ano":1938}'
```

```http Criar
HTTP/1.1 201 Created
Location: /livros/2
{"id":2,"titulo":"Vidas Secas","ano":1938}
```

```bash
curl -X PATCH http://localhost:3000/livros/2 -H 'Content-Type: application/json' \
  -d '{"ano":null}'
```

```json Mudar só o ano
{"id":2,"titulo":"Vidas Secas","ano":null}
```

Há uma diferença entre **não mandar** o campo e mandar **`null`**. Sem o campo, nada muda. Com `null`, a pessoa pediu para **apagar** o valor.

## O que sai

O livro tem um `custo` que não aparece em nenhuma resposta. A função `paraFora` escolhe os campos **um a um**. Se amanhã a tabela ganhar uma coluna secreta, ela não vaza. Esse objeto escolhido se chama [DTO](/conceitos/dtos-e-dados-expostos).

## Combinar uma vez

- **Datas** em texto ISO, no horário universal: `2026-12-27T21:00:00Z`.
- **Dinheiro** em centavos, como inteiro, ou como texto. Nunca em número quebrado.
- **Nomes** dos campos em um estilo só.
- **Erros** sempre no [mesmo formato](/conceitos/formato-de-erro-no-express).
- **Listas** dentro de um objeto, como `{ "itens": [] }`. Assim cabe a [paginação](/conceitos/paginacao-no-express) depois, sem quebrar ninguém.

> [!nao] Responder 200 com um erro dentro
>
> `200 {"sucesso": false}` engana o navegador, o cache, os gráficos e quem programa. O [status](/conceitos/status-no-express) existe para isso.

> [!atencao] Desenhe para quem usa, e não para o banco
>
> Se a tela precisa do livro com o nome do autor, devolva junto. Obrigar o cliente a fazer dez pedidos porque são duas tabelas é contar a ele um problema que é seu.
