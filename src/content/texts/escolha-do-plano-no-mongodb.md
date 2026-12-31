> [!definicao]
>
> O **planejador** (*query planner*) decide qual índice usar. Havendo mais de um candidato, ele faz um **teste curto** com todos e fica com o melhor.

> [!analogia] Fila do mercado
>
> Você manda cada filho para uma fila. Quem chegar mais perto do caixa **primeiro** chama os outros. Na semana seguinte, vocês vão direto para aquela fila. Até o dia em que ela trava, e o teste recomeça.

```animacao
filas-do-mercado-mongodb
```

## Ver os candidatos

```js mongosh
db.pedidos.insertMany(Array.from({ length: 20000 }, (_, i) => ({
  cliente: i % 2000, estado: i % 100 === 0 ? "aberto" : "entregue", total: i % 700
}))).acknowledged
db.pedidos.createIndex({ cliente: 1 })
db.pedidos.createIndex({ estado: 1 })
const e = db.pedidos.find({ cliente: 101, estado: "entregue" }).explain("allPlansExecution")
e.queryPlanner.winningPlan.inputStage.indexName
e.queryPlanner.rejectedPlans.map(p => p.inputStage?.indexName ?? p.stage)
e.executionStats.allPlansExecution.map(p => `leu ${p.totalDocsExamined}, achou ${p.nReturned}`)
```

O resultado:

```text resposta
cliente_1
[ 'estado_1' ]
[ 'leu 10, achou 10', 'leu 11, achou 0' ]
```

O índice por cliente levou a poucas fichas. O índice por estado leria quase todas.

## O plano guardado

Testar a cada consulta seria caro. O vencedor vai para o **plan cache**, e consultas com a mesma **forma** o reaproveitam. Forma é o desenho sem os valores: `cliente: 101` e `cliente: 7` têm a mesma.

O plano guardado sai de cena quando:

- um índice é criado, apagado ou escondido;
- o servidor reinicia;
- ele passa a trabalhar **muito mais** do que no teste.

```js mongosh
db.pedidos.find({ cliente: 101, estado: "entregue" }).toArray().length
db.pedidos.find({ cliente: 7, estado: "entregue" }).toArray().length
db.pedidos.getPlanCache().list().length
db.pedidos.getPlanCache().clear().ok
db.pedidos.getPlanCache().list().length
```

O resultado:

```text resposta
10
10
1
1
0
```

Duas consultas com a mesma forma, um plano guardado.

## Quando ele erra

A mesma forma pode pedir caminhos diferentes. "Pedidos abertos" são 200; "entregues", 19.800. O plano bom para um é ruim para o outro.

```ramos
O índice escolhido é ruim
Existe um índice composto que resolveria -> Crie, é o melhor conserto
Um índice sobra e atrapalha -> Esconda e meça
Nada disso resolve -> hint na consulta
Não dá para mudar o código -> Query settings, no servidor
```

```js exemplo
db.pedidos.find({ cliente: 101, estado: "entregue" }).hint({ cliente: 1 })
```

As *query settings*, da versão 8.0 em diante, guardam essa escolha no servidor com o comando `setQuerySettings`.

> [!nao] `hint` esquecido no código
>
> Alguém apaga o índice, e a consulta passa a dar **erro**, porque o hint pede algo que não existe. Se usar, anote o motivo ao lado.

> [!atencao] "De repente ficou lento"
>
> Quando nada mudou no código, desconfie do plano. Compare o `explain` com o de ontem, ou veja a troca de índice no [registro de consultas lentas](/conceitos/consultas-lentas-no-log).
