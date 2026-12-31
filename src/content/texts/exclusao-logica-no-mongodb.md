> [!definicao]
>
> Na **exclusão lógica** (*soft delete*), a ficha continua no banco com uma marca, como `apagadoEm`. O sistema passa a **fingir** que ela não existe.

> [!analogia] Lixeira do computador
>
> Você arrasta o arquivo para a lixeira. Ele sumiu da mesa, mas dá para trazer de volta. Só some mesmo quando alguém **esvazia**.

```animacao
lixeira-do-computador-mongodb
```

## Marcar e trazer de volta

```js mongosh
db.notas.insertMany([{ _id: 1, texto: "comprar pão" }, { _id: 2, texto: "ligar para Ana" }]).acknowledged
db.notas.updateOne({ _id: 1 }, { $currentDate: { apagadoEm: true } }).modifiedCount
db.notas.find({ apagadoEm: null }, { apagadoEm: 0 })
db.notas.updateOne({ _id: 1 }, { $unset: { apagadoEm: "" } }).modifiedCount
db.notas.countDocuments({ apagadoEm: null })
```

O resultado:

```text resposta
1
[ { _id: 2, texto: 'ligar para Ana' } ]
1
2
```

`apagadoEm: null` combina com quem **não tem** o campo. E a data conta quando foi, o que um `apagado: true` não conta.

## O preço

Uma consulta esqueceu o filtro? O item apagado **aparece** na tela. Por isso, passe por um lugar só:

```js repositorio.mjs
export const notas = (colecao) => ({
  listar: (filtro = {}) => colecao.find({ ...filtro, apagadoEm: null }).toArray(),
  apagar: (id) => colecao.updateOne({ _id: id }, { $currentDate: { apagadoEm: true } }),
  restaurar: (id) => colecao.updateOne({ _id: id }, { $unset: { apagadoEm: "" } }),
});
```

Ou crie uma [view](/conceitos/views-no-mongodb) que já esconde as marcadas.

## E-mail único com fichas marcadas

A Bia apagou a conta e quer se cadastrar de novo. A ficha marcada ainda ocupa o e-mail. A saída é um [índice parcial](/conceitos/indice-parcial-e-esparso), que só olha as contas vivas. Ele não aceita "campo ausente", então use uma marca que exista sempre:

```js mongosh
db.contas.createIndex({ email: 1 }, { unique: true, partialFilterExpression: { ativa: true } })
db.contas.insertOne({ email: "bia@exemplo.com", ativa: false }).acknowledged
db.contas.insertOne({ email: "bia@exemplo.com", ativa: true }).acknowledged
```

O resultado:

```text resposta
email_1
true
true
```

## Qual escolher?

```ramos
Alguém pode querer de volta?
Sim, como notas e pedidos -> Marque, e esvazie depois de um prazo
Não, como sessões vencidas -> Apague
A pessoa pediu para sair, pela lei -> Apague os dados pessoais de verdade
Preciso do histórico, mas longe das buscas -> Mova para outra coleção
```

> [!nao] Marcar e nunca esvaziar
>
> Depois de anos, metade da coleção é lixo que ninguém vê e todo mundo paga. Junte um [índice TTL](/conceitos/indice-ttl) em `apagadoEm`: ele apaga de vez depois do prazo.

> [!atencao] LGPD não aceita "fingir"
>
> Quando alguém tem direito à exclusão, a marca não basta: os dados pessoais precisam sair ou perder a ligação com a pessoa. Veja [LGPD no MongoDB](/conceitos/lgpd-no-mongodb).
