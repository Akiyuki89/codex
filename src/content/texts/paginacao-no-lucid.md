> [!definicao]
>
> **Paginar** é entregar uma lista longa em pedaços. Quem pede diz a página, e a resposta traz aquelas linhas e a informação para navegar: quantas são e quantas páginas há.

> [!analogia] As folhas do álbum
>
> As fotos da família são mil. Ninguém espalha mil fotos na mesa. O álbum mostra **seis por folha**, e no canto está escrito “folha 3 de 170”. Você sabe onde está e quanto falta. O `paginate` monta as folhas.

```animacao
folhas-do-album-adonisjs
```

## A primeira página

```ts start/routes.ts
import vine from '@vinejs/vine'
import Quarto from '#models/quarto'

const listaValidator = vine.create({
  pagina: vine.number().min(1).optional(),
  porPagina: vine.number().range([1, 50]).optional(),
})

router.get('/quartos', async ({ request }) => {
  const { pagina = 1, porPagina = 2 } = await request.validateUsing(listaValidator)

  const quartos = await Quarto.query()
    .select('id', 'nome')
    .orderBy('nome')
    .orderBy('id')
    .paginate(pagina, porPagina, 'pagina')

  quartos.baseUrl('/quartos').queryString({ porPagina })
  return quartos
})
```

```bash
curl 'http://localhost:3333/quartos?pagina=2'
```

```json
{
  "meta": {
    "total": 4,
    "perPage": 2,
    "currentPage": 2,
    "pageName": "pagina",
    "lastPage": 2,
    "firstPage": 1,
    "firstPageUrl": "/quartos?porPagina=2&pagina=1",
    "lastPageUrl": "/quartos?porPagina=2&pagina=2",
    "nextPageUrl": null,
    "previousPageUrl": "/quartos?porPagina=2&pagina=1"
  },
  "data": [
    { "id": 1, "nome": "Jatobá" },
    { "id": 4, "nome": "Pitanga" }
  ]
}
```

O `meta` é a informação de navegação. O `data` são as linhas. O terceiro argumento do `paginate` é o nome do campo na URL; sem ele, seria `page`. E o `queryString` faz os links manterem os outros filtros.

## O que ele pergunta ao banco

```ts rascunho.ts
import Quarto from '#models/quarto'
import emitter from '@adonisjs/core/services/emitter'

emitter.on('db:query', (consulta) => console.log(consulta.sql))

await Quarto.query().orderBy('nome').paginate(2, 2)
```

```text Saída
select count(*) as `total` from `quartos`
select * from `quartos` order by `nome` asc limit ? offset ?
```

São **duas** consultas. A primeira conta tudo. A segunda pula as anteriores (`offset`) e traz as próximas (`limit`). Para o evento `db:query` funcionar, a conexão precisa de `debug: true` em `config/database.ts`.

## Os três cuidados

**Ordene sempre.** Sem `orderBy`, o banco devolve na ordem que quiser, e uma linha pode aparecer em duas páginas. Se houver nomes repetidos, desempate pelo `id`, como no exemplo.

**Ponha um teto.** Sem o `range([1, 50])`, alguém pede `porPagina=1000000` e derruba o servidor.

**Página que não existe não é erro.** A página 99 devolve `data` vazio e o `meta` normal.

## Quando a lista é enorme

O `offset` não salta: o banco lê e joga fora tudo o que vem antes. Na página 50 mil, isso pesa. E, se alguém cria um item enquanto você lê, a lista anda e você vê uma linha repetida.

A saída é **continuar de onde parou**, sem número de página:

```ts start/routes.ts
router.get('/historico', async ({ request }) => {
  const depoisDe = Number(request.input('depoisDe', 0))
  const quartos = await Quarto.query()
    .select('id', 'nome')
    .where('id', '>', depoisDe)
    .orderBy('id')
    .limit(2)

  return { data: quartos, proximo: quartos.at(-1)?.id ?? null }
})
```

```bash
curl http://localhost:3333/historico
curl 'http://localhost:3333/historico?depoisDe=2'
```

```text Saída
{"data":[{"id":1,"nome":"Jatobá"},{"id":2,"nome":"Ipê"}],"proximo":2}
{"data":[{"id":3,"nome":"Araucária"},{"id":4,"nome":"Pitanga"}],"proximo":4}
```

O banco vai direto ao ponto pelo índice do `id`. Isso se chama **paginação por cursor**. O Lucid não tem um método pronto para ela, mas são três linhas.

| | `paginate` | Por cursor |
| --- | --- | --- |
| Ir para a página 7 | Sim | Não, só a próxima |
| Mostrar o total | Sim | Não |
| Lista gigante | Fica lenta | Continua rápida |
| Boa para | Telas de administração | Rolagem infinita, sincronização |

> [!atencao] O total também custa
>
> Contar milhões de linhas pode demorar mais do que buscá-las. Se ninguém olha o total, não conte: busque **uma linha a mais** que a página. Se ela vier, existe próxima.
