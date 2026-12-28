> [!definicao]
>
> O **query builder** é um construtor de consultas: você encadeia pedaços, como filtro, ordem e limite, e ele escreve o SQL. A consulta só vai ao banco quando você usa `await`.

> [!analogia] O sanduíche no balcão
>
> Você escolhe por partes: pão, queijo, “sem cebola”, “corta ao meio”. Enquanto fala, nada foi feito. Só quando você diz **“pode fazer”** a chapa trabalha. Os métodos são os ingredientes. O `await` é o “pode fazer”.

```animacao
sanduiche-no-balcao-adonisjs
```

## Montar por partes

```ts rascunho.ts
import Quarto from '#models/quarto'

const consulta = Quarto.query()
  .where('ativo', true)
  .where('diariaCentavos', '<=', 30000)
  .orderBy('diariaCentavos')
  .limit(5)

console.log(consulta.toQuery())

const quartos = await consulta
console.log(quartos.map((quarto) => quarto.nome))
```

```text Saída
select * from `quartos` where `ativo` = true and `diaria_centavos` <= 30000 order by `diaria_centavos` asc limit 5
[ 'Araucária', 'Jatobá' ]
```

Você usa o nome do model, `diariaCentavos`, e ele traduz para o da coluna. O `toQuery` mostra o SQL sem executar.

## Os filtros

| Método | SQL |
| --- | --- |
| `.where('nome', 'Ipê')` | `nome = 'Ipê'` |
| `.where('capacidade', '>', 2)` | `capacidade > 2` |
| `.whereIn('id', [1, 2])` | `id in (1, 2)` |
| `.whereNull('descricao')` | `descricao is null` |
| `.whereBetween('capacidade', [2, 4])` | `capacidade between 2 and 4` |
| `.whereILike('nome', '%ara%')` | Contém, sem ligar para maiúsculas |

## O OU que fura o filtro

“Quartos ativos que sejam baratos **ou** grandes.” O jeito que parece certo está errado:

```ts rascunho.ts
import Quarto from '#models/quarto'

const errada = Quarto.query()
  .where('ativo', true)
  .where('diariaCentavos', '<', 20000)
  .orWhere('capacidade', '>=', 3)

const certa = Quarto.query()
  .where('ativo', true)
  .where((grupo) => {
    grupo.where('diariaCentavos', '<', 20000).orWhere('capacidade', '>=', 3)
  })

console.log((await errada).map((quarto) => quarto.nome))
console.log((await certa).map((quarto) => quarto.nome))
```

```text Saída
[ 'Ipê', 'Araucária', 'Pitanga' ]
[ 'Ipê', 'Araucária' ]
```

A Pitanga está desativada e apareceu na primeira. Sem parênteses, o SQL lê “ativo e barato, **ou** qualquer grande”. A função dentro do `where` cria os parênteses. Num sistema com vários clientes, esse erro mostra dados de um para o outro.

## Filtros que podem faltar

Numa busca, cada campo é opcional. Em vez de uma escada de `if`:

```ts start/routes.ts
import vine from '@vinejs/vine'
import Quarto from '#models/quarto'

const buscaValidator = vine.create({
  pessoas: vine.number().min(1).optional(),
  ate: vine.number().positive().optional(),
  ordem: vine.enum(['nome', 'diariaCentavos']).optional(),
})

router.get('/quartos', async ({ request }) => {
  const { pessoas, ate, ordem } = await request.validateUsing(buscaValidator)

  return Quarto.query()
    .select('id', 'nome')
    .where('ativo', true)
    .if(pessoas, (consulta) => consulta.where('capacidade', '>=', pessoas!))
    .if(ate, (consulta) => consulta.where('diariaCentavos', '<=', ate!))
    .orderBy(ordem ?? 'nome')
})
```

```bash
curl 'http://localhost:3333/quartos?pessoas=2&ate=25000'
curl -o /dev/null -w '%{http_code}' 'http://localhost:3333/quartos?ordem=senha'
```

```text Saída
[{"id":3,"nome":"Araucária"},{"id":1,"nome":"Jatobá"}]
422
```

O `enum` na ordem importa. Um nome de coluna vindo de fora **não** é protegido como um valor. Aceite só os da sua lista.

## Contar e somar

```ts rascunho.ts
import db from '@adonisjs/lucid/services/db'

const [resumo] = await db
  .from('reservas')
  .where('situacao', 'confirmada')
  .count('* as quantas')
  .sum('total_centavos as total')

console.log(resumo)
```

```text Saída
{ quantas: 2, total: 148000 }
```

O `as` dá nome ao resultado. Para números soltos assim, o `db` é mais direto que o model. No PostgreSQL, a contagem chega como **texto**: use `Number(...)`.

> [!sim] Traga só o necessário
>
> O `.select('id', 'nome')` evita carregar textos longos numa lista.

> [!atencao] Um builder, um uso
>
> Os métodos **mudam** a própria consulta. Para partir da mesma base e seguir por dois caminhos, use `consulta.clone()`.
