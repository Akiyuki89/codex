> [!definicao]
>
> **`$set`** escreve um campo, **`$unset`** remove e **`$rename`** troca o nome. Todos aceitam vários campos de uma vez.

> [!analogia] Quadro de recados
>
> Colar um bilhete novo ou trocar o que está escrito: `$set`. Arrancar o bilhete: `$unset`. Trocar só o **título** no alto do bilhete: `$rename`.

```animacao
quadro-de-recados-mongodb
```

## Escrever

```js mongosh
db.clientes.insertOne({ _id: 1, nome: "Bia", fone: "1111", apelido: "Bibi" }).acknowledged
```

```js mongosh
db.clientes.updateOne({ _id: 1 }, {
  $set: { cidade: "Santos", "preferencias.newsletter": false }
}).modifiedCount
db.clientes.findOne({ _id: 1 })
```

O resultado:

```text resposta
1
{
  _id: 1,
  nome: 'Bia',
  fone: '1111',
  apelido: 'Bibi',
  cidade: 'Santos',
  preferencias: { newsletter: false }
}
```

`cidade` não existia, e nasceu. `preferencias` também não, e o banco criou a [ficha de dentro](/conceitos/documentos-aninhados) para guardar `newsletter`.

## Remover

```js mongosh
db.clientes.updateOne({ _id: 1 }, { $unset: { apelido: "" } }).modifiedCount
db.clientes.findOne({ _id: 1 }, { apelido: 1, nome: 1 })
```

O resultado:

```text resposta
1
{ _id: 1, nome: 'Bia' }
```

O valor ao lado do nome (`""`) não importa. É só porque o formato exige um valor.

## Trocar o nome

```js mongosh
db.clientes.updateMany({ fone: { $exists: true } }, { $rename: { fone: "telefone" } }).modifiedCount
db.clientes.findOne({ _id: 1 }, { telefone: 1 })
```

O resultado:

```text resposta
1
{ _id: 1, telefone: '1111' }
```

O filtro com `$exists` deixa de lado quem já foi arrumado. Assim, rodar de novo não faz mal.

## Vários de uma vez

```js exemplo
db.clientes.updateOne({ _id: 1 }, {
  $set: { cidade: "Recife" },
  $unset: { rascunho: "" },
  $inc: { visitas: 1 }
})
```

Tudo acontece junto: ninguém vê a ficha pela metade. Só não dá para mexer no **mesmo campo** com dois operadores.

## Um valor para quem não tem

```js mongosh
db.clientes.updateMany({ ativo: { $exists: false } }, { $set: { ativo: true } }).modifiedCount
```

O resultado:

```text resposta
1
```

É assim que se cria um campo novo em fichas antigas, sem mexer nas que já têm.

> [!nao] `$set: { campo: null }` para remover
>
> O campo continua lá, com valor nulo. [Nulo e ausente](/conceitos/null-e-campo-ausente-no-mongodb) são coisas diferentes. Para tirar, use `$unset`.

> [!atencao] `$rename` em campo muito usado quebra o código antigo
>
> Entre trocar o nome no banco e publicar o programa novo, alguém vai ler o nome velho e não achar. Faça em etapas, como em [migrar o formato sem parar](/conceitos/migrar-formato-sem-parar).
