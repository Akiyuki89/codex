> [!definicao]
>
> No MongoDB, **banco** e **coleção** nascem sozinhos quando você guarda a primeira ficha. Só é preciso criar à mão quando a coleção tem regras especiais.

> [!analogia] Etiqueta na gaveta
>
> Você cola a etiqueta "Notas fiscais" em uma gaveta. Só com a etiqueta, ela ainda não guarda nada. No dia em que a **primeira nota** entra, passa a ser a gaveta das notas.

```animacao
etiqueta-na-gaveta-mongodb
```

## Nascer por uso

```js mongosh
use loja
show collections
db.clientes.insertOne({ nome: "Bia" })
show collections
```

O resultado:

```text resposta
{
  acknowledged: true,
  insertedId: ObjectId('6b35fbd28a97dc4c00986529')
}
clientes
```

O primeiro `show collections` não mostrou nada. O segundo já mostra `clientes`, sem você ter pedido para criar.

Por isso um banco novo não aparece em `show dbs` logo depois do `use`: ele ainda está sem nada dentro.

## Criar com regras

`createCollection` é útil quando a coleção precisa nascer com algum combinado:

```js mongosh
db.createCollection("avisos", { capped: true, size: 100000, max: 50 })
db.avisos.isCapped()
```

O resultado:

```text resposta
{ ok: 1 }
true
```

Essa guarda só os últimos 50 avisos: é uma [coleção limitada](/conceitos/colecoes-limitadas). Outros motivos para criar à mão:

| Quero | Opção |
| --- | --- |
| Conferir o formato das fichas | `validator` ([JSON Schema](/conceitos/validacao-com-json-schema-no-mongodb)) |
| Guardar medições ao longo do tempo | `timeseries` ([séries temporais](/conceitos/series-temporais-no-mongodb)) |
| Ignorar acentos e maiúsculas | `collation` ([collation](/conceitos/collation-no-mongodb)) |

## Ver, renomear e apagar

```js mongosh
db.clientes.renameCollection("pessoas")
db.pessoas.countDocuments()
db.pessoas.drop()
show collections
```

O resultado:

```text resposta
{ ok: 1 }
1
true
avisos
```

`db.dropDatabase()` apaga o banco inteiro.

> [!nao] Um banco para cada cliente ou para cada mês
>
> Cada coleção e cada índice viram arquivos no disco. Milhares deles deixam o servidor pesado. O comum é **um banco por sistema** e poucas coleções. Veja [coleções demais](/conceitos/erros-de-modelagem-no-mongodb).

> [!atencao] Os três bancos que já estavam lá
>
> `admin`, `config` e `local` são do próprio MongoDB. Guardam usuários, configuração e o histórico das réplicas. Não coloque os seus dados neles.
