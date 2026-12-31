> [!definicao]
>
> **`deleteOne`** apaga uma ficha. **`deleteMany`** apaga todas as que combinam com o filtro. É **na hora e para sempre**.

> [!analogia] Fragmentadora de papel
>
> Papel que entra não volta. Por isso ninguém joga a pilha inteira de uma vez: você **olha folha por folha** antes de enfiar.

```animacao
fragmentadora-mongodb
```

## Olhe antes

Use o mesmo filtro, primeiro com `find`:

```js mongosh
db.produtos.insertMany([
  { _id: 1, nome: "Caneca", ativo: true },
  { _id: 2, nome: "Boné", ativo: false },
  { _id: 3, nome: "Mochila", ativo: false }
]).acknowledged
db.produtos.countDocuments({ ativo: false })
db.produtos.find({ ativo: false })
```

O resultado:

```text resposta
2
[
  { _id: 2, nome: 'Boné', ativo: false },
  { _id: 3, nome: 'Mochila', ativo: false }
]
```

São essas duas mesmo? Então apague:

```js mongosh
db.produtos.deleteMany({ ativo: false })
db.produtos.find()
```

O resultado:

```text resposta
{ acknowledged: true, deletedCount: 2 }
[ { _id: 1, nome: 'Caneca', ativo: true } ]
```

## Uma só

```js mongosh
db.produtos.deleteOne({ _id: 1 })
db.produtos.deleteOne({ _id: 99 })
```

O resultado:

```text resposta
{ acknowledged: true, deletedCount: 1 }
{ acknowledged: true, deletedCount: 0 }
```

`deletedCount: 0` não é erro: não havia ninguém com esse filtro.

Use o `_id` sempre que puder. Com um filtro largo, `deleteOne` apaga a **primeira que aparecer**, e você não controla qual é.

## Apagar tudo

| Comando | Apaga as fichas | Apaga os índices e as regras |
| --- | --- | --- |
| `deleteMany({})` | Sim, uma por uma | Não |
| `drop()` | Sim, de uma vez | Sim |

Para limpar uma coleção enorme e recomeçar, `drop()` é muito mais rápido.

## Apagar sozinho, com o tempo

Se a regra é "apague depois de 30 dias", não escreva uma rotina. O [índice TTL](/conceitos/indice-ttl) faz isso.

## Milhões de fichas

`deleteMany` em milhões prende disco e réplicas por muito tempo. Vá em pedaços:

```js exemplo
let apagadas;
do {
  const ids = db.logs.find({ dia: { $lt: limite } }, { _id: 1 }).limit(5000).toArray().map(f => f._id);
  apagadas = db.logs.deleteMany({ _id: { $in: ids } }).deletedCount;
  sleep(200);
} while (apagadas > 0);
```

> [!nao] Variável que não veio
>
> `deleteMany({ dono: idDoUsuario })` com `idDoUsuario` indefinido pode virar "todas sem dono", ou pior. Confira se o valor existe e pare com erro se não existir.

> [!atencao] Quem apontava para ela?
>
> O banco não sabe que o pedido 10 citava o cliente que você apagou. Não há ligação automática. Muitas vezes é melhor [marcar como apagado](/conceitos/exclusao-logica-no-mongodb).
