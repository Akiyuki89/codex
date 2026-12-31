> [!definicao]
>
> **Arquivar** é tirar da coleção principal as fichas antigas e guardá-las em um lugar mais barato, de onde ainda dá para consultar.

> [!analogia] Caixa no sótão
>
> O imposto de dez anos atrás não fica na mesa. Vai para uma caixa, **com etiqueta**, no sótão. Você não jogou fora. Só parou de tropeçar nele todo dia.

```animacao
caixa-no-sotao-mongodb
```

## Por que tirar

Uma coleção com oito anos de pedidos, em que todo mundo só olha os últimos três meses:

- os índices têm **30 vezes** mais entradas do que o necessário;
- a cópia de segurança demora horas;
- restaurar demora mais ainda.

## Copiar, conferir, apagar

```js mongosh
db.pedidos.insertMany([
  { _id: 1, fechadoEm: new Date("2021-03-01"), cliente: { _id: 7, nome: "Bia" }, total: 65 },
  { _id: 2, fechadoEm: new Date("2022-07-10"), cliente: { _id: 9, nome: "Caio" }, total: 90 },
  { _id: 3, fechadoEm: new Date("2026-08-10"), cliente: { _id: 7, nome: "Bia" }, total: 30 }
]).acknowledged
const limite = new Date("2024-01-01")
db.pedidos.aggregate([
  { $match: { fechadoEm: { $lt: limite } } },
  { $merge: { into: "pedidosArquivo", on: "_id", whenMatched: "keepExisting" } }
])
const ids = db.pedidos.find({ fechadoEm: { $lt: limite } }, { _id: 1 }).toArray().map(p => p._id)
const copiados = db.pedidosArquivo.countDocuments({ _id: { $in: ids } })
copiados === ids.length ? db.pedidos.deleteMany({ _id: { $in: ids } }).deletedCount : "não apague: faltam fichas"
db.pedidos.countDocuments()
```

O resultado:

```text resposta
2
1
```

O `whenMatched: "keepExisting"` permite rodar de novo sem estragar: o que já foi copiado fica como está. E nada é apagado sem **conferência**.

## Para onde levar

| Destino | Custo | Consulta |
| --- | --- | --- |
| Outra coleção | Quase igual | Igual |
| Outro servidor, menor | Menor | Igual, mais lenta |
| [Online Archive](/conceitos/online-archive) do Atlas | Bem menor | Pelo mesmo banco |
| Arquivo em um serviço de armazenamento | O menor | Precisa importar |

## A ficha precisa se bastar

Daqui a cinco anos, o cliente 7 pode não existir mais. Por isso o pedido guarda o **nome** junto, e não só o `clienteId`. Arquivo que depende de outra coleção vira charada.

> [!nao] Apagar com TTL o que devia ser guardado
>
> O [índice TTL](/conceitos/indice-ttl) **apaga**, não arquiva. Se a lei pede para guardar notas por cinco anos, copie antes.

> [!atencao] Avise o sistema
>
> A tela "pedidos de 2021" precisa procurar no arquivo. Se ninguém avisar, o cliente vai achar que os pedidos sumiram.
