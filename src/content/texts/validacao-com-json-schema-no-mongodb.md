> [!definicao]
>
> A **validação** é um conjunto de regras, escrito em **JSON Schema**, que o banco confere a cada gravação. Ficha fora da regra é recusada.

> [!analogia] Balança do aeroporto
>
> Não adianta explicar que a mala "está quase boa". A balança marca, e a regra é a **mesma para todos**, não importa em qual balcão você foi. O código do seu programa é um balcão. O banco é a balança.

```animacao
balanca-do-aeroporto-mongodb
```

## Escrever as regras

```js mongosh
db.createCollection("clientes", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: ["nome", "email"],
    properties: {
      nome: { bsonType: "string", minLength: 2 },
      email: { bsonType: "string", pattern: "^.+@.+$" },
      idade: { bsonType: "int", minimum: 0, maximum: 130 },
      plano: { enum: ["gratis", "pago"] },
      telefones: { bsonType: "array", maxItems: 5, items: { bsonType: "string" } }
    }
  } }
}).ok
```

| Regra | Quer dizer |
| --- | --- |
| `required` | Estes campos não podem faltar |
| `bsonType` | O tipo do valor |
| `minimum`, `maximum` | Faixa de números |
| `minLength`, `pattern` | Tamanho e desenho do texto |
| `enum` | Só um destes valores |
| `items`, `maxItems` | O que cabe na lista, e quantos |

Um campo que não está em `required` pode faltar. Mas, se vier, precisa seguir a regra.

## Ver a recusa

```js mongosh
db.clientes.insertOne({ nome: "Bia", email: "bia@exemplo.com", idade: 31 }).acknowledged
try {
  db.clientes.insertOne({ nome: "C", idade: "24" })
} catch (e) {
  print(e.message)
  e.errInfo.details.schemaRulesNotSatisfied.forEach(r => print(
    r.operatorName, r.missingProperties ?? r.propertiesNotSatisfied.map(p => p.propertyName)
  ))
}
```

O resultado:

```text resposta
Document failed validation
properties [ 'nome', 'idade' ]
required [ 'email' ]
```

A mensagem é seca, mas o `errInfo` conta tudo: faltou `email`, e `nome` e `idade` não passaram.

## Impedir campos desconhecidos

`additionalProperties: false` recusa qualquer campo fora da lista. Se usar, inclua `_id` nas `properties`, senão **nada** entra.

## Banco ou código?

| | No banco | No código |
| --- | --- | --- |
| Vale para | Todos os programas e pessoas | Só aquele programa |
| Mensagem para quem preenche | Ruim | Boa |
| Regras do negócio | Limitadas | Livres |

Use os dois. O código dá a mensagem bonita. O banco é a última barreira, inclusive contra alguém mexendo pelo [Compass](/conceitos/compass-do-mongodb).

> [!nao] Número inteiro que o Node.js manda
>
> `idade: 31` pode chegar como `int` ou `double`, conforme o programa. Se `bsonType: "int"` recusar números bons, use `bsonType: "number"` ou `["int", "double"]`.

> [!atencao] Compare campos também
>
> O `validator` aceita operadores comuns ao lado do esquema: `{ $jsonSchema: …, $expr: { $lt: ["$inicio", "$fim"] } }` garante que o fim venha depois do início.
