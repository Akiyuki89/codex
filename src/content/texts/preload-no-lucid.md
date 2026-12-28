> [!definicao]
>
> O **preload** traz as relações de uma lista inteira numa consulta a mais. Sem ele, é fácil cair no **N+1**: uma consulta para a lista e mais uma para **cada** item dela.

> [!analogia] A lista de compras
>
> Faltam dez ingredientes. Você pode ir ao mercado, voltar com o ovo, ir de novo, voltar com o leite. Dez viagens. Ou escreve uma **lista** e vai uma vez. O caminho até o mercado custa mais do que pegar o ovo. Com o banco é igual.

```animacao
lista-de-compras-adonisjs
```

## Ver o problema

Vamos contar as consultas com o evento `db:query`. Ele só avisa se a conexão tiver `debug: true`, em `config/database.ts`.

```ts rascunho.ts
import emitter from '@adonisjs/core/services/emitter'
import Reserva from '#models/reserva'

emitter.on('db:query', (consulta) => console.log(consulta.sql))

const reservas = await Reserva.query().orderBy('id')
for (const reserva of reservas) {
  await reserva.load('quarto')
}
```

```text Quatro consultas para três reservas
select * from `reservas` order by `id` asc
select * from `quartos` where `id` = ? limit ?
select * from `quartos` where `id` = ? limit ?
select * from `quartos` where `id` = ? limit ?
```

Três reservas, quatro idas ao banco. Com cem reservas, seriam cento e uma. O código funciona, e no seu computador é rápido. Em produção, com o banco em outra máquina, a tela arrasta.

## Resolver com preload

```ts rascunho.ts
import emitter from '@adonisjs/core/services/emitter'
import Reserva from '#models/reserva'

emitter.on('db:query', (consulta) => console.log(consulta.sql))

const reservas = await Reserva.query()
  .preload('quarto')
  .preload('user', (consulta) => consulta.select('id', 'fullName'))
  .orderBy('id')

for (const { quarto, user } of reservas) {
  console.log(quarto.nome, 'para', user.fullName)
}
```

```text Saída
select * from `reservas` order by `id` asc
select * from `quartos` where `id` in (?, ?, ?)
select `id`, `full_name` from `users` where `id` in (?, ?)
Jatobá para Bia Lima
Ipê para Caio Reis
Araucária para Bia Lima
```

Agora são três, uma por tabela, e continuariam três com mil reservas. O Lucid junta os ids e pergunta tudo com `in (...)`. Depois ele entrega cada quarto à reserva certa.

> [!nao] Não esqueça a chave no select
>
> Ao escolher colunas numa relação, inclua a que liga as tabelas. Sem o `id` do usuário, o Lucid não sabe de quem é cada linha e lança um erro.

## Relação dentro de relação

```ts rascunho.ts
import Quarto from '#models/quarto'

const quartos = await Quarto.query()
  .whereHas('reservas', (consulta) => consulta.where('situacao', 'confirmada'))
  .preload('reservas', (reservas) => {
    reservas.where('situacao', 'confirmada').preload('user')
  })
  .withCount('avaliacoes')
  .withAggregate('avaliacoes', (consulta) => consulta.avg('nota').as('media'))
  .orderBy('id')

for (const quarto of quartos) {
  const { avaliacoes_count: quantas, media } = quarto.$extras
  console.log(quarto.nome, quarto.reservas[0].user.fullName, quantas, media)
}
```

```text Saída
Jatobá Bia Lima 2 4.5
Ipê Caio Reis 1 3
```

São três ferramentas diferentes:

| Ferramenta | Responde |
| --- | --- |
| `preload` | Traga também as reservas |
| `whereHas` | Só quartos que **tenham** reserva confirmada |
| `withCount`, `withAggregate` | Quantas são, qual a média, sem trazer as linhas |

Os números calculados ficam em `$extras`, porque não são colunas da tabela. Repetir o filtro no `whereHas` e no `preload` é de propósito: um escolhe os quartos, o outro escolhe as reservas mostradas.

## Só os últimos de cada um

“As duas últimas reservas **de cada** quarto” não sai com `limit`, que valeria para o total. Use `groupLimit(2)` dentro do preload.

> [!sim] Lista com relação
>
> Vai mostrar o nome do quarto em cada linha? `preload`. Só precisa do número? `withCount`.

> [!nao] Preload de tudo
>
> Trazer cinco relações que a tela não usa também é lento, e ocupa memória.

> [!atencao] Deixe o teste vigiar
>
> O N+1 volta sem avisar, quando alguém acrescenta um campo na tela. Num [teste](/conceitos/testes-com-banco-no-adonis) da lista principal, conte os eventos `db:query` e exija um número máximo.
