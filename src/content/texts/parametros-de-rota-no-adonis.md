> [!definicao]
>
> Um **parâmetro de rota** é um pedaço do endereço que **varia**. Você dá um nome a ele com dois-pontos, como em `/quartos/:id`, e lê o valor em `params`.

> [!analogia] O crachá em branco
>
> Num evento, todos os crachás dizem “Olá, meu nome é ____”. A frase é fixa e o espaço muda. A organização não imprime um crachá diferente para cada convidado: ela deixa a **lacuna** e cada um preenche. O `:id` é a lacuna do endereço.

```animacao
cracha-em-branco-adonisjs
```

## Ler o parâmetro

```ts start/routes.ts
import Quarto from '#models/quarto'

router.get('/quartos/:id', async ({ params }) => {
  const quarto = await Quarto.findOrFail(params.id)
  return { nome: quarto.nome, tipoDoId: typeof params.id }
})
```

```bash
curl http://localhost:3333/quartos/2
```

```json
{ "nome": "Ipê", "tipoDoId": "string" }
```

Repare no tipo: `string`. Tudo que vem do endereço é texto, mesmo quando parece número.

## Conferir e converter

O `where` diz como o parâmetro deve ser. Se não combinar, a rota é **pulada**, e a sua função nem roda:

```ts start/routes.ts
router
  .get('/reservas/:id', ({ params }) => {
    return { id: params.id, tipo: typeof params.id }
  })
  .where('id', router.matchers.number())
```

```bash
curl http://localhost:3333/reservas/7
curl -o /dev/null -w '%{http_code}' http://localhost:3333/reservas/sete
```

```text Saída
{"id":7,"tipo":"number"}
404
```

Agora é número de verdade, e `sete` virou 404 sem você escrever um `if`. Os prontos são três:

| Conferidor | Aceita | Entrega |
| --- | --- | --- |
| `router.matchers.number()` | Só dígitos | Número |
| `router.matchers.uuid()` | Um UUID | Texto em minúsculas |
| `router.matchers.slug()` | Texto de endereço, como `quarto-jatoba` | Texto |

Para uma regra sua, passe `{ match: /^[A-Z]{3}$/, cast: (v) => v.toLowerCase() }`. E para valer em todas as rotas do arquivo, use `router.where('id', router.matchers.number())` no topo.

## Mais de um, opcional e coringa

```ts start/routes.ts
router.get('/quartos/:quartoId/fotos/:fotoId', ({ params }) => params)

router.get('/agenda/:mes?', ({ params }) => {
  return { mes: params.mes ?? 'atual' }
})

router.get('/ajuda/*', ({ params }) => params['*'])
```

```bash
curl http://localhost:3333/quartos/2/fotos/9
curl http://localhost:3333/agenda
curl http://localhost:3333/ajuda/pagamento/pix
```

```text Saída
{"quartoId":"2","fotoId":"9"}
{"mes":"atual"}
["pagamento","pix"]
```

O opcional e o coringa só podem ser o **último** pedaço.

## Erro comum: a rota fixa que nunca responde

O Adonis testa as rotas **na ordem do arquivo**. A primeira que combina ganha:

```ts start/routes.ts
router.get('/avisos/:id', ({ params }) => ({ atendeu: 'dinâmica', id: params.id }))
router.get('/avisos/novos', () => ({ atendeu: 'fixa' }))
```

```bash
curl http://localhost:3333/avisos/novos
```

```json
{ "atendeu": "dinâmica", "id": "novos" }
```

A palavra `novos` caiu na lacuna do `:id`. Duas saídas: escrever a fixa **antes**, ou exigir número na dinâmica com `where`. A segunda funciona em qualquer ordem.

> [!sim] Parâmetro
>
> Para dizer **qual** coisa: o quarto 2, a reserva 7.

> [!nao] Não use para filtros
>
> Página, ordenação e busca vão depois do `?`, como em `/quartos?pagina=2`. Veja [request](/conceitos/request-do-adonis).

> [!atencao] Deixar o específico ganhar sempre
>
> Em `config/app.ts`, a opção `router: { matcher: 'tree', precedence: 'specificity' }` muda a regra: o trecho fixo vence o dinâmico, seja qual for a ordem. O kit já vem com `tree`, mas não com `precedence`. Ao ligar num projeto antigo, rode os testes, porque algumas rotas podem trocar de dono.
