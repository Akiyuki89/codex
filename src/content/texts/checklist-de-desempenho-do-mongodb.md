> [!definicao]
>
> Este **checklist** põe em ordem os ajustes de desempenho, do que **mais rende e menos custa** ao que mais custa.

> [!analogia] Conta de luz alta
>
> Antes de trocar a geladeira, **apague a luz** do quarto vazio. Depois, veja a borracha da porta. Só no fim se fala em comprar. Quem começa pela compra gasta mais e continua com a luz acesa.

```animacao
conta-de-luz-mongodb
```

## A ordem

| | Pergunta | Se não, veja |
| --- | --- | --- |
| 1 | As dez consultas mais pesadas usam índice? | [Consultas lentas no log](/conceitos/consultas-lentas-no-log) |
| 2 | Os índices compostos seguem a ordem ESR? | [Índice composto](/conceitos/indice-composto-no-mongodb) |
| 3 | A tela faz uma busca, e não cem? | [Consultas N+1](/conceitos/consultas-n-mais-1) |
| 4 | A consulta traz só os campos que usa? | [Projeção](/conceitos/projecao-no-mongodb) |
| 5 | As páginas usam cursor, e não `skip` grande? | [Paginação rápida](/conceitos/paginacao-rapida-no-mongodb) |
| 6 | As fichas são pequenas, sem listas que crescem? | [Lista que cresce sem parar](/conceitos/arrays-sem-limite) |
| 7 | Os índices sem uso foram apagados? | [Índices sem uso](/conceitos/indices-sem-uso-no-mongodb) |
| 8 | Existe um cliente só, com pool medido? | [Tamanho do pool](/conceitos/tamanho-do-pool-do-mongodb) |
| 9 | Tudo tem prazo? | [Prazos e sobrecarga](/conceitos/prazos-e-sobrecarga-no-mongodb) |
| 10 | O que se usa cabe na memória? | [Working set](/conceitos/working-set) |
| 11 | O repetido e pesado tem cache? | [Cache](/conceitos/cache-na-frente-do-mongodb) |
| 12 | A máquina está no limite, depois de tudo isso? | [Dimensionar](/conceitos/dimensionar-o-mongodb) |

## Dois achados em um comando

Coleções com consultas sem índice, e índices que ninguém usou desde que o servidor subiu:

```js mongosh
db.pedidos.insertMany(Array.from({ length: 2000 }, (_, i) => ({ _id: i, cliente: i % 50, cidade: "c" + (i % 9) }))).acknowledged;
db.pedidos.createIndexes([{ cliente: 1 }, { cidade: 1 }]);
for (let i = 0; i < 5; i++) db.pedidos.find({ cliente: i }).toArray();
db.pedidos.find({ total: 9 }).toArray().length
```

```js mongosh
const semUso = db.pedidos.aggregate([{ $indexStats: {} }]).toArray().filter((x) => Number(x.accesses.ops) === 0 && x.name !== "_id_").map((x) => x.name);
const varreduras = db.pedidos.aggregate([{ $collStats: { queryExecStats: {} } }]).toArray()[0].queryExecStats.collectionScans.total;
({ semUso, varreduras: Number(varreduras) })
```

O resultado:

```text resposta
{ semUso: [ 'cidade_1' ], varreduras: 1 }
```

## O método

**Um ajuste de cada vez**

```fluxo
Meça e anote -> Mude UMA coisa -> Meça igual -> Melhorou? Fica -> Não? Desfaça
```

Quem muda cinco coisas na mesma noite não sabe qual ajudou, nem qual atrapalhou.

```ramos
Vale continuar?
O p95 está dentro do prometido -> Pare. Vá cuidar de outra coisa
Uma tela só está ruim -> Conserte a tela, e não o banco
Tudo ruim, o tempo todo -> Siga a lista do começo
```

> [!nao] Copiar ajustes da internet
>
> "Aumente o cache", "ligue isto no kernel". Sem medir antes, você não sabe se melhorou. A maioria dos padrões do MongoDB já é boa. O que costuma estar errado são as **nossas** consultas.

> [!atencao] Guarde os antes e depois
>
> "Busca de pedidos: 840 ms, criei o índice X, 6 ms." Em um ano, essa lista vira o melhor material de treino do time.
