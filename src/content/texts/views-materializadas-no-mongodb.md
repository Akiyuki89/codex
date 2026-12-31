> [!definicao]
>
> Uma **view materializada** é o resultado de um pipeline **gravado** em uma coleção. Abrir é rápido. Em troca, ela só muda quando você manda refazer.

> [!analogia] Resumo do jornal
>
> O telejornal da noite mostra o resumo do dia. Ninguém reexibe as 24 horas para cada pessoa que liga a TV. Às 20h30, o resumo está **pronto**, e pode já ter acontecido algo depois.

```animacao
resumo-do-jornal-mongodb
```

## Criar e refazer

```js mongosh
db.vendas.insertMany([
  { em: new Date("2026-07-10"), loja: "A", total: 50 },
  { em: new Date("2026-08-02"), loja: "A", total: 100 },
  { em: new Date("2026-08-03"), loja: "B", total: 30 }
]).acknowledged
const atualizar = desde => db.vendas.aggregate([
  { $match: { em: { $gte: desde } } },
  { $group: {
    _id: { mes: { $dateToString: { date: "$em", format: "%Y-%m" } }, loja: "$loja" },
    total: { $sum: "$total" }, vendas: { $sum: 1 }
  } },
  { $set: { atualizadoEm: "$$NOW" } },
  { $merge: { into: "vendasPorMes", whenMatched: "replace" } }
]).toArray().length
atualizar(new Date("2026-01-01"))
db.vendasPorMes.find({}, { atualizadoEm: 0 }).sort({ _id: 1 })
```

O resultado:

```text resposta
[
  { _id: { mes: '2026-07', loja: 'A' }, total: 50, vendas: 1 },
  { _id: { mes: '2026-08', loja: 'A' }, total: 100, vendas: 1 },
  { _id: { mes: '2026-08', loja: 'B' }, total: 30, vendas: 1 }
]
```

## Só o que pode ter mudado

Entrou uma venda em agosto. Julho não precisa ser recalculado:

```js mongosh
db.vendas.insertOne({ em: new Date("2026-08-20"), loja: "B", total: 70 }).acknowledged
atualizar(new Date("2026-08-01"))
db.vendasPorMes.findOne({ "_id.mes": "2026-08", "_id.loja": "B" }).total
```

O resultado:

```text resposta
100
```

O corte precisa cair no **começo** de um mês. Partindo do dia 15, o total de agosto sairia pela metade, e o `$merge` trocaria o certo pelo errado.

## Ela é uma coleção de verdade

Pode ter **índices próprios**, coisa que uma view comum não tem:

```js exemplo
db.vendasPorMes.createIndex({ "_id.loja": 1, "_id.mes": -1 })
```

## Quando refazer

| Jeito | Atraso |
| --- | --- |
| Agendado, com cron ou um Trigger no Atlas | De minutos a um dia |
| Depois de cada carga de dados | Nenhum, entre as cargas |
| Ouvindo as mudanças, com [change streams](/conceitos/change-streams) | Segundos |

## As três opções

| | View comum | Materializada | [Valor calculado](/conceitos/padrao-valor-calculado) |
| --- | --- | --- | --- |
| Lê | Lento, se pesada | Rápido | Rápido |
| Atraso | Nenhum | Até a próxima vez | Nenhum |
| Custo | A cada leitura | A cada atualização | A cada gravação |

> [!nao] Vendas apagadas
>
> Se **todas** as vendas de uma loja em um mês forem apagadas, o grupo deixa de existir no resultado, e o `$merge` não mexe na linha velha. Para esses casos, apague as linhas do período antes, ou use `$out`.

> [!atencao] Mostre a hora
>
> "Atualizado às 14:05", na tela, evita metade das perguntas sobre números que não batem.
