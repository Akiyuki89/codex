> [!definicao]
>
> Um **array** é uma lista: vários valores, em ordem, dentro de um campo só.

> [!analogia] Varal
>
> Um varal, várias peças penduradas, uma ao lado da outra. Você acrescenta na ponta, tira uma do meio, conta quantas há. Só não dá para pendurar roupa **sem parar**: uma hora a corda arrebenta.

```animacao
varal-mongodb
```

## Três tipos de lista

```js mongosh
db.receitas.insertOne({
  _id: 1,
  nome: "Bolo de cenoura",
  marcas: ["doce", "forno"],
  notas: [5, 4, 5],
  passos: [
    { ordem: 1, faca: "Bater no liquidificador" },
    { ordem: 2, faca: "Assar por 40 minutos" }
  ]
}).acknowledged
```

`marcas` tem textos, `notas` tem números e `passos` tem **fichas**. A última é a mais usada: itens do pedido, endereços, contatos.

## Buscar olha dentro

```js mongosh
db.receitas.findOne({ marcas: "doce" }, { nome: 1 })
db.receitas.findOne({ "passos.faca": /forno|Assar/ }, { nome: 1 })
```

O resultado:

```text resposta
{ _id: 1, nome: 'Bolo de cenoura' }
{ _id: 1, nome: 'Bolo de cenoura' }
```

Você não precisou dizer "procure em cada posição". O banco faz isso sozinho.

## Por posição

A contagem começa do zero:

```js mongosh
db.receitas.findOne({ _id: 1 }).passos[0]
db.receitas.findOne({ "marcas.0": "doce" }, { _id: 0, nome: 1 })
```

O resultado:

```text resposta
{ ordem: 1, faca: 'Bater no liquidificador' }
{ nome: 'Bolo de cenoura' }
```

## Mexer na lista

| Quero | Operador |
| --- | --- |
| Acrescentar no fim | [`$push`](/conceitos/push-addtoset-e-each) |
| Acrescentar se ainda não estiver | [`$addToSet`](/conceitos/push-addtoset-e-each) |
| Tirar | [`$pull`](/conceitos/pull-pop-e-pullall) |
| Mudar um item | [posicional `$`](/conceitos/operador-posicional-no-mongodb) |
| Contar | `$size` |

## Cabe quanto?

A ficha inteira tem um [teto de 16 MB](/conceitos/limite-de-16-mb), mas o problema vem antes. Uma lista com milhares de itens deixa **toda** leitura e toda alteração daquela ficha pesada.

```ramos
A lista tem um tamanho máximo que você conhece?
Sim, como telefones ou passos da receita -> Guarde na ficha
Não, como comentários ou acessos -> Faça outra coleção
```

> [!nao] Buscar com a lista inteira
>
> `find({ marcas: ["doce"] })` procura quem tem **exatamente** essa lista e nada mais. A receita tem duas marcas, então não aparece. Para "contém", escreva o valor sem colchetes.

> [!atencao] Lista de um item só
>
> Alguns programas gravam `"doce"` quando há um valor e `["doce", "forno"]` quando há dois. A busca funciona, mas o `$push` falha no texto. Guarde sempre como lista, mesmo com um item.
