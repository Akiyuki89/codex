> [!definicao]
>
> No padrão **polimórfico**, uma coleção guarda fichas de **tipos diferentes** que têm muito em comum. Um campo, como `tipo`, diz qual é qual.

> [!analogia] Estacionamento
>
> Carros, motos e vans entram no mesmo pátio. Todos têm placa e hora de entrada. Só a van tem **altura**. O estacionamento não precisa de três pátios. Precisa olhar o tipo na hora de cobrar.

```animacao
patio-de-veiculos-mongodb
```

## Tudo que a pessoa assiste

```js mongosh
db.midias.insertMany([
  { _id: 1, tipo: "filme", titulo: "O Mar", ano: 2024, minutos: 118 },
  { _id: 2, tipo: "serie", titulo: "A Ilha", ano: 2025, temporadas: 3 },
  { _id: 3, tipo: "podcast", titulo: "Boa Noite", ano: 2025, episodios: 210 }
]).acknowledged
db.midias.find({ ano: 2025 }, { titulo: 1, tipo: 1 })
db.midias.find({ tipo: "filme", minutos: { $lt: 120 } }, { titulo: 1 })
```

O resultado:

```text resposta
[
  { _id: 2, tipo: 'serie', titulo: 'A Ilha' },
  { _id: 3, tipo: 'podcast', titulo: 'Boa Noite' }
]
[ { _id: 1, titulo: 'O Mar' } ]
```

A busca "tudo de 2025" foi uma só. Com três coleções, seriam três buscas e uma ordenação no programa.

## No código

```js mostra.mjs
const descrever = {
  filme: (m) => `${m.titulo}, ${m.minutos} min`,
  serie: (m) => `${m.titulo}, ${m.temporadas} temporadas`,
};

const mostrar = (m) => descrever[m.tipo]?.(m) ?? m.titulo;

console.log(mostrar({ tipo: "filme", titulo: "O Mar", minutos: 118 }));
console.log(mostrar({ tipo: "curso", titulo: "Culinária" }));
```

```bash
node mostra.mjs
```

```text saída
O Mar, 118 min
Culinária
```

A última linha trata um tipo que o programa **ainda não conhece**. Isso vai acontecer, então não deixe quebrar.

## Índice só para um tipo

```js exemplo
db.midias.createIndex({ minutos: 1 }, { partialFilterExpression: { tipo: "filme" } })
```

O [índice parcial](/conceitos/indice-parcial-e-esparso) não perde espaço com quem não tem o campo.

## Coleção única: assuntos ligados, lado a lado

Uma variação guarda o pedido, os itens e a entrega como fichas **separadas** na mesma coleção, com um campo de ligação:

```js mongosh
db.loja.insertMany([
  { _id: "p1", tipo: "pedido", liga: ["p1"], total: 65 },
  { _id: "p1-i1", tipo: "item", liga: ["p1"], produto: "Caneca" },
  { _id: "p1-e1", tipo: "entrega", liga: ["p1"], cidade: "Santos" }
]).acknowledged
db.loja.createIndex({ liga: 1 })
db.loja.find({ liga: "p1" }, { tipo: 1 })
```

O resultado:

```text resposta
[
  { _id: 'p1', tipo: 'pedido' },
  { _id: 'p1-i1', tipo: 'item' },
  { _id: 'p1-e1', tipo: 'entrega' }
]
```

Uma busca traz tudo do pedido, e cada parte ainda pode mudar sozinha.

> [!nao] Juntar o que não se busca junto
>
> Clientes e produtos na mesma coleção, só porque dá, embaralha índices e permissões. A pergunta é sempre: existe uma **tela** que mostra os dois misturados?

> [!atencao] Valide por tipo
>
> A [validação](/conceitos/validacao-com-json-schema-no-mongodb) aceita `oneOf`: "se é filme, precisa ter minutos; se é série, temporadas".
