> [!definicao]
>
> Uma operação **atômica** acontece **inteira ou nada**. Ninguém vê o meio do caminho, e uma queda de energia não deixa metade feita.

> [!analogia] Interruptor de luz
>
> A lâmpada está acesa ou apagada. Não existe "meio aceso". Já **apagar as luzes da casa toda** é uma caminhada: se a campainha tocar no meio, metade fica acesa.

```animacao
interruptor-de-luz-mongodb
```

## Uma ficha: sempre atômica

```js mongosh
db.contas.insertMany([
  { _id: "ana", saldo: 100, extrato: [] },
  { _id: "beto", saldo: 50, extrato: [] }
]).acknowledged
db.contas.updateOne({ _id: "ana", saldo: { $gte: 30 } }, {
  $inc: { saldo: -30 },
  $push: { extrato: "saque de 30" },
  $set: { mexidaEm: new Date("2026-08-10") }
}).modifiedCount
db.contas.findOne({ _id: "ana" })
```

O resultado:

```text resposta
1
{
  _id: 'ana',
  saldo: 70,
  extrato: [ 'saque de 30' ],
  mexidaEm: ISODate('2026-08-10T00:00:00.000Z')
}
```

Três mudanças, em três campos, e **uma** escrita. Nunca haverá o saldo novo sem a linha no extrato.

## Várias fichas: uma de cada vez

Um `updateMany` em mil fichas são mil escritas. Cada uma é atômica. O conjunto, não:

- se o servidor cair no meio, 400 mudaram e 600 não;
- quem lê durante o processo vê uma mistura.

O mesmo vale para `insertMany` e `bulkWrite`.

## As letras do ACID

| Letra | Quer dizer | No MongoDB |
| --- | --- | --- |
| **A**tomicidade | Tudo ou nada | Por ficha; por transação, se usar uma |
| **C**onsistência | As regras valem sempre | Índice único e validação |
| **I**solamento | Um não vê o meio do outro | Por ficha; por transação |
| **D**urabilidade | O que foi confirmado não se perde | Com o [write concern](/conceitos/write-concern) certo |

## A saída mais barata

```ramos
As duas coisas precisam mudar juntas?
Cabem na mesma ficha -> Guarde juntas, e pronto
São fichas diferentes, e o meio do caminho é grave -> Transação
Uma pode mudar um segundo depois -> Mude uma, avise a outra
```

O pedido e os seus itens na **mesma ficha** nunca ficam pela metade. Essa é uma das maiores vantagens de [modelar com documentos](/conceitos/embutir-ou-referenciar).

> [!nao] Ler, calcular e gravar
>
> O programa lê o saldo, soma e grava. São **duas** operações, e outra pessoa pode passar no meio. Faça a conta no banco, com [`$inc`](/conceitos/inc-mul-min-e-max) e a condição no filtro.

> [!atencao] "MongoDB não tem transação"
>
> Tem, para várias fichas e coleções, desde a versão 4.0, de 2018. A frase é velha. O que continua valendo é que, com boa modelagem, você precisa pouco delas.
