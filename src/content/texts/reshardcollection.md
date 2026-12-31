> [!definicao]
>
> O **`reshardCollection`** muda a [shard key](/conceitos/shard-key) de uma coleção que já existe. O banco monta uma **cópia** dividida do jeito novo, acompanha as mudanças e, no fim, troca uma pela outra.

> [!analogia] Reorganizar a biblioteca
>
> Os livros estavam por **cor da capa**, e ninguém achava nada. Sem fechar as portas, montam-se estantes novas **por assunto** no salão ao lado. Quando tudo está copiado, inclusive o que chegou no meio, troca-se a placa da entrada.

```animacao
estantes-por-assunto-mongodb
```

## Fazer

A coleção foi dividida por estado do pedido, uma péssima ideia: só há dois valores.

```js mongosh
const ns = db.getName() + ".pedidos";
sh.shardCollection(ns, { estado: 1 }).ok
db.pedidos.insertMany(Array.from({ length: 5000 }, (_, i) => ({ cliente: i % 400, estado: i % 40 ? "pago" : "aberto" }))).insertedCount
const onde = () => db.pedidos.aggregate([{ $collStats: { count: {} } }, { $project: { _id: 0, shard: 1, count: 1 } }]).toArray().map((x) => x.shard + ": " + x.count).sort().join(", ");
onde()
```

O resultado:

```text resposta
a: 5000
```

```js mongosh
db.adminCommand({ reshardCollection: ns, key: { cliente: "hashed" }, numInitialChunks: 4 }).ok
onde()
db.getSiblingDB("config").collections.findOne({ _id: ns }).key
```

O resultado:

```text resposta
1
a: 2617, b: 2383
{ cliente: 'hashed' }
```

O que estava em um servidor só se espalhou, e a coleção nunca saiu do ar.

Não se assuste com a demora: mesmo com cinco mil fichas, o comando leva **uns cinco minutos**. O banco espera esse mínimo de propósito, para os outros servidores saberem da mudança.

## O que ele exige

| Exigência | Por quê |
| --- | --- |
| Espaço para outra cópia da coleção, com os índices | As duas existem ao mesmo tempo |
| Disco e processador com folga | Tudo é lido e regravado |
| Aplicação que aguente até 2 segundos sem gravar | É a troca, no fim |
| As consultas novas já prontas para a chave nova | Senão, viram espalhadas |

Acompanhe com:

```js exemplo
db.getSiblingDB("admin").aggregate([
  { $currentOp: { allUsers: true, localOps: false } },
  { $match: { type: "op", "originatingCommand.reshardCollection": "loja.pedidos" } },
])
```

Aparece quanto falta, em segundos (`remainingOperationTimeEstimatedSecs`). Para desistir, `sh.abortReshardCollection("loja.pedidos")`.

## O caminho barato

Se a chave atual está quase boa e só falta **dividir mais**, acrescente um campo no fim:

```js exemplo
db.adminCommand({ refineCollectionShardKey: "loja.pedidos", key: { cliente: 1, _id: 1 } })
```

Ele não move nada: só muda a regra. Precisa de um índice com os dois campos.

```ramos
Qual dos dois?
Fichas demais de um mesmo cliente -> refineCollectionShardKey
A chave não aparece nas buscas -> reshardCollection
Entrou um shard novo e quero espalhar rápido -> reshardCollection com a mesma chave e forceRedistribution
```

> [!nao] Fazer em produção sem ensaio
>
> Em centenas de gigabytes, leva **horas**. Restaure uma cópia em um ambiente de teste, meça o tempo e só então marque a data.

> [!atencao] Refaz de quebra
>
> Como a coleção é reescrita do zero, os índices saem novinhos e o espaço desperdiçado some. Às vezes, o disco usado **cai** depois.
