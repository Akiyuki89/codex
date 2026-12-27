> [!definicao]
>
> Um **parâmetro de rota** é um pedaço do endereço que **varia**, marcado com dois-pontos: `/produtos/:id`. A **query string** é a lista de pares depois do `?`, como em `?ordem=preco`. O primeiro diz **qual** coisa; a segunda diz **como** você a quer.

> [!analogia] O armário da academia
>
> O corredor é um só, com cem portas iguais. O que muda é o **número da chave**. Ninguém constrói um corredor por aluno. Em `/produtos/:id`, o corredor é `/produtos/`, e o `id` é o número da chave que o visitante trouxe.

```animacao
armario-da-academia-fastify
```

## Os dois juntos

```ts servidor.ts
import Fastify from 'fastify'

const app = Fastify()

app.get<{
  Params: { categoria: string; id: string }
  Querystring: { ordem?: string }
}>('/lojas/:categoria/itens/:id', async (request) => {
  return { params: request.params, query: request.query }
})

app.get('/lojas/:categoria/itens/novidades', async () => 'rota fixa')
//@MAIS

await app.listen({ port: 3000 })
```

```bash
curl 'http://localhost:3000/lojas/paes/itens/7?ordem=preco&pagina=2'
```

```json
{"params":{"categoria":"paes","id":"7"},"query":{"ordem":"preco","pagina":"2"}}
```

Repare nas aspas em `"7"` e `"2"`. O endereço é texto, então **tudo chega como texto**. `request.query.pagina + 1` daria `"21"`, e não 3. Quem converte é o [schema](/conceitos/validacao-no-fastify).

A rota fixa vence a variável, mesmo escrita depois:

```bash
curl http://localhost:3000/lojas/paes/itens/novidades
```

```text
rota fixa
```

## Valores repetidos

Quando a mesma chave aparece duas vezes, vem uma **lista**:

```bash
curl 'http://localhost:3000/lojas/paes/itens/7?cor=azul&cor=verde'
```

```json
{"params":{"categoria":"paes","id":"7"},"query":{"cor":["azul","verde"]}}
```

É um susto comum: um campo que era texto vira lista porque alguém repetiu a chave, às vezes de propósito. O schema também resolve isso.

## Outras formas

```ts formas.ts
import Fastify from 'fastify'

const app = Fastify()

app.get('/cardapio/:dia?', async (request) => request.params)
app.get('/mapa/:lat-:lng', async (request) => request.params)
app.get('/fotos/:nome(^\\d+).png', async (request) => request.params)
app.get('/arquivos/*', async (request) => request.params)

await app.listen({ port: 3000 })
```

| Escreva | Peça | Chega |
| --- | --- | --- |
| `/cardapio/:dia?` | `/cardapio` | `{}` |
| `/cardapio/:dia?` | `/cardapio/sabado` | `{"dia":"sabado"}` |
| `/mapa/:lat-:lng` | `/mapa/15-30` | `{"lat":"15","lng":"30"}` |
| `/fotos/:nome(^\\d+).png` | `/fotos/42.png` | `{"nome":"42"}` |
| `/arquivos/*` | `/arquivos/2026/nota.pdf` | `{"*":"2026/nota.pdf"}` |

- **`?`** no último parâmetro o torna opcional.
- **`-`** separa dois parâmetros no mesmo trecho.
- **Parênteses** guardam uma **expressão regular**. Custa mais caro ao roteador, e o Fastify recusa as que podem travar.
- **`*`** pega o resto. Uma rota só com `*` atende o que nenhuma outra quis.

Precisa de dois-pontos de verdade no endereço? Escreva dois: `/pedidos::cancelar` responde em `/pedidos:cancelar`.

## O valor chega decodificado

O endereço viaja com códigos: `%20` é espaço, e `%2f` é barra. O Fastify **desfaz** esses códigos antes de entregar:

```bash
curl http://localhost:3000/cardapio/..%2f..%2fsegredo
```

```json
{"dia":"../../segredo"}
```

> [!nao] Nunca monte um caminho de arquivo com isso
>
> Um `path.join('fotos', nome)` com esse valor sairia da pasta. Esse ataque se chama *path traversal*. Para entregar arquivos, use o [@fastify/static](/conceitos/arquivos-e-paginas-no-fastify), que confere os limites.

> [!atencao] Limite de tamanho
>
> Um parâmetro com mais de 100 caracteres é recusado com o status 414, por segurança. Se os seus códigos são maiores, aumente com `routerOptions: { maxParamLength: 200 }`. O nome do parâmetro também vale atenção: maiúsculas e minúsculas contam, tanto no endereço quanto no nome.
