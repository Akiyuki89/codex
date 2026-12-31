> [!definicao]
>
> Migrar **sem parar** é passar por um período em que os **dois formatos** convivem: o código entende ambos enquanto as fichas são convertidas.

> [!analogia] Trocar a ponte
>
> Ninguém derruba a ponte velha e depois constrói a nova. Faz a nova **ao lado**, desvia os carros aos poucos e, quando ninguém mais passa na velha, desmonta.

```animacao
trocar-a-ponte-mongodb
```

## O plano

Queremos trocar `nome: "Ana Lima"` por `nome: "Ana"` e `sobrenome: "Lima"`.

**Cinco passos, cada um publicável sozinho**

```fluxo
O código lê o formato novo e, se não houver, o antigo
O código grava nos dois formatos
Uma rotina converte as fichas antigas em lotes
O código passa a ler só o novo
O campo antigo é removido
```

Se algo der errado no passo 3, o código do passo 2 continua funcionando. Você sempre pode **voltar um passo**.

## A rotina, em lotes

```js mongosh
db.pessoas.insertMany(Array.from({ length: 1050 }, (_, i) => ({ _id: i + 1, nomeCompleto: `Pessoa ${i + 1} Silva` }))).acknowledged
let ultimo = 0, lotes = 0
while (true) {
  const ids = db.pessoas.find({ _id: { $gt: ultimo }, sobrenome: { $exists: false } }, { _id: 1 })
    .sort({ _id: 1 }).limit(500).toArray().map(p => p._id)
  if (ids.length === 0) break
  db.pessoas.updateMany({ _id: { $in: ids }, sobrenome: { $exists: false } }, [
    { $set: { partes: { $split: ["$nomeCompleto", " "] } } },
    { $set: { sobrenome: { $last: "$partes" } } },
    { $unset: "partes" }
  ])
  ultimo = ids.at(-1); lotes++
  sleep(50)
}
```

```js mongosh
db.pessoas.countDocuments({ sobrenome: { $exists: false } })
db.pessoas.findOne({ _id: 1050 })
```

O resultado:

```text resposta
0
{ _id: 1050, nomeCompleto: 'Pessoa 1050 Silva', sobrenome: 'Silva' }
```

Três cuidados nesse laço:

1. **Lotes de 500** com uma pausa. Um `updateMany` só, em milhões, pesaria no disco e atrasaria as réplicas.
2. **O filtro pula quem já foi**. Se a rotina cair, basta rodar de novo.
3. **Avança pelo `_id`**, que tem índice.

## Preguiçosa ou de uma vez?

| | Converter ao abrir | Rotina em lotes |
| --- | --- | --- |
| Trabalho extra | Nenhum | Precisa rodar e acompanhar |
| Fichas que ninguém abre | Ficam antigas para sempre | Convertidas |
| Buscar pelo campo novo | Não acha as antigas | Acha todas |

Se você vai **buscar** pelo campo novo, precisa da rotina.

## Conferir antes de apagar

```js mongosh
db.pessoas.countDocuments({ nomeCompleto: { $exists: true }, sobrenome: { $exists: false } })
db.pessoas.updateMany({ nomeCompleto: { $exists: true }, sobrenome: { $exists: true } }, { $unset: { nomeCompleto: "" } }).modifiedCount
```

O resultado:

```text resposta
0
1050
```

O primeiro número precisa ser **zero**.

> [!nao] Renomear com `$rename` e publicar o código junto
>
> Durante a publicação, uma parte dos servidores roda o código velho e procura o campo que sumiu. Por alguns minutos, tudo parece sem nome.

> [!atencao] Espere antes do último passo
>
> Deixe o campo antigo por uma ou duas semanas. O relatório mensal que ninguém lembrava vai aparecer nesse prazo.
