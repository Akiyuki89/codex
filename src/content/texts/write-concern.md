> [!definicao]
>
> O **write concern** é o nível de confirmação que você exige de uma gravação: **quantos servidores** do grupo precisam tê-la antes do "ok".

> [!analogia] Recado para a equipe
>
> "Avisei" pode ser: gritei no corredor (`w: 0`), falei com **uma** pessoa (`w: 1`) ou **a maioria** me respondeu "anotado" (`majority`). Se aquela única pessoa for embora, o recado foi junto.

```animacao
recado-para-a-equipe-mongodb
```

## Os níveis

| Valor | Confirma quando | Risco |
| --- | --- | --- |
| `w: "majority"` (padrão) | A maioria tem | Nenhuma escrita confirmada se perde |
| `w: 1` | O primário tem | Pode sumir em uma troca de líder |
| `w: 0` | Nunca espera | Você nem sabe se chegou |
| `w: 3` | Três servidores têm | Para se um deles cair |

`j: true` exige que esteja **no diário em disco**, e não só na memória. Com `majority`, isso já é o normal.

## Pedir

```js mongosh
db.pedidos.insertOne({ _id: 1, total: 65 }, { writeConcern: { w: "majority", wtimeout: 5000 } }).acknowledged
db.visitas.insertOne({ pagina: "/" }, { writeConcern: { w: 0 } }).acknowledged
db.adminCommand({ getDefaultRWConcern: 1 }).defaultWriteConcern
```

O resultado:

```text resposta
true
false
{ w: 'majority', wtimeout: 0 }
```

Com `w: 0`, `acknowledged` é `false`: o banco não prometeu nada.

## Pedir demais

O laboratório tem **um** servidor. Exigir três:

```js mongosh
db.pedidos.insertOne({ _id: 2, total: 30 }, { writeConcern: { w: 3, wtimeout: 1000 } })
db.pedidos.countDocuments()
```

O resultado:

```text resposta
Not enough data-bearing nodes
2
```

Veja que curioso: deu erro, mas a contagem é **2**. A escrita **foi feita** no primário; o que falhou foi a confirmação. Isso confunde muita gente: um erro de write concern não desfaz nada.

## Quanto custa

`majority` espera a cópia chegar a outro servidor. Na mesma região, são poucos milissegundos. Entre continentes, mais de cem.

```ramos
O que você está gravando?
Dinheiro, pedido, cadastro -> majority, o padrão
Contagem de visitas, telemetria -> w 1 pode bastar
Qualquer coisa que faria falta -> Nunca w 0
```

> [!nao] Baixar para `w: 1` "porque está lento"
>
> Meça antes. Quase sempre a lentidão é índice demais ou gravação de um em um. O [bulkWrite](/conceitos/bulkwrite) dá um ganho bem maior, sem abrir mão da segurança.

> [!atencao] `wtimeout` não é um prazo de execução
>
> É só o tempo de espera pela confirmação. Sem ele, se um servidor cair, a chamada pode ficar esperando sem fim.
