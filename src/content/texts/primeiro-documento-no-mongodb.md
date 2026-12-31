> [!definicao]
>
> Quase todo sistema faz quatro coisas com um dado: **criar, ler, alterar e apagar**. Em inglês, as iniciais formam **CRUD**.

> [!analogia] Caderno de contatos
>
> Você anota a Bia. Procura a Bia. A Bia trocou de telefone: você corrige **só o telefone**. A Bia pediu para sair: você risca. O caderno inteiro cabe em quatro gestos.

```animacao
caderno-de-contatos-mongodb
```

## 1. Guardar

```js mongosh
db.contatos.insertOne({
  nome: "Bia",
  telefone: "11 90000-1111",
  cidade: "Santos"
})
```

O resultado:

```text resposta
{
  acknowledged: true,
  insertedId: ObjectId('6b35fbd20fc0a797bd7b0f56')
}
```

`acknowledged: true` quer dizer "recebi e guardei". O `insertedId` é o número de identificação que o banco [criou sozinho](/conceitos/objectid).

## 2. Achar

Você descreve o que procura com uma ficha de exemplo:

```js mongosh
db.contatos.findOne({ nome: "Bia" })
```

O resultado:

```text resposta
{
  _id: ObjectId('6b35fbd20fc0a797bd7b0f56'),
  nome: 'Bia',
  telefone: '11 90000-1111',
  cidade: 'Santos'
}
```

Leia em voz alta: "nos contatos, ache um em que o nome seja Bia". Apareceu o campo `_id`, que você não escreveu. Toda ficha tem um.

## 3. Alterar

O primeiro pedaço diz **qual** ficha. O segundo diz **o que** mudar:

```js mongosh
db.contatos.updateOne(
  { nome: "Bia" },
  { $set: { telefone: "11 98888-2222" } }
)
db.contatos.findOne({ nome: "Bia" }, { _id: 0 })
```

O resultado:

```text resposta
{
  acknowledged: true,
  insertedId: null,
  matchedCount: 1,
  modifiedCount: 1,
  upsertedCount: 0
}
{ nome: 'Bia', telefone: '11 98888-2222', cidade: 'Santos' }
```

- `matchedCount: 1`: achou uma ficha.
- `modifiedCount: 1`: mudou uma ficha.
- A cidade continua lá, porque `$set` só mexe no que você citou.

## 4. Apagar

```js mongosh
db.contatos.deleteOne({ nome: "Bia" })
db.contatos.findOne({ nome: "Bia" })
```

O resultado:

```text resposta
{ acknowledged: true, deletedCount: 1 }
null
```

`null` é a resposta para "não achei ninguém".

## Resumo dos quatro gestos

| Gesto | Comando | Precisa de |
| --- | --- | --- |
| Criar | `insertOne(ficha)` | A ficha |
| Ler | `find(filtro)` | O que procurar |
| Alterar | `updateOne(filtro, mudança)` | Qual e o quê |
| Apagar | `deleteOne(filtro)` | Qual |

> [!nao] Filtro sem nada dentro
>
> `deleteMany({})` apaga **todas** as fichas, porque um filtro sem condições combina com tudo. Antes de apagar ou alterar, rode `find` com o mesmo filtro e veja quem aparece.

> [!atencao] `matchedCount: 0` não é erro
>
> O banco não reclama quando nada combina. Se o seu código depende da mudança, confira esse número e avise a pessoa.
