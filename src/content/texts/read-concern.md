> [!definicao]
>
> O **read concern** diz que **garantia** a leitura precisa ter: qualquer dado que o servidor tenha, ou só o que já está **seguro** na maioria.

> [!analogia] Notícia do bairro
>
> "Ouvi dizer" é rápido, e às vezes é desmentido (`local`). "Saiu no jornal, **confirmado por três pessoas**" demora um pouco mais, e não volta atrás (`majority`).

```animacao
noticia-do-bairro-mongodb
```

## Os níveis

| Nível | O que você lê |
| --- | --- |
| `local` (padrão) | O que aquele servidor tem. Pode ser desfeito em uma troca de líder |
| `available` | Como `local`; em coleções divididas, pode trazer fichas repetidas |
| `majority` | Só o que a maioria já guardou |
| `linearizable` | O mais novo de todos, conferido com a maioria **na hora** |
| `snapshot` | Tudo como estava em um mesmo instante |

## Pedir

```js mongosh
db.pedidos.insertOne({ _id: 1, estado: "pago" }).acknowledged
db.pedidos.find({ _id: 1 }).readConcern("majority").toArray()
db.pedidos.find({ _id: 1 }).readConcern("linearizable").maxTimeMS(2000).toArray()
```

O resultado:

```text resposta
[ { _id: 1, estado: 'pago' } ]
[ { _id: 1, estado: 'pago' } ]
```

Com tudo funcionando, os resultados são iguais. A diferença aparece quando algo quebra.

## O que pode dar errado com `local`

**Uma leitura que vira fumaça**

```fluxo
Alguém grava no primário com w 1
Você lê e vê o dado novo
O primário cai antes de copiar para os outros
Outro servidor assume, sem aquele dado
O que você leu nunca existiu
```

É raro. Mas "raro" em um extrato bancário é inaceitável.

## Combinar os dois lados

| Gravação | Leitura | Resultado |
| --- | --- | --- |
| `majority` | `local`, no primário | Bom para quase tudo |
| `majority` | `majority` | Nada do que você leu será desfeito |
| `majority` | `linearizable` | O mais novo, garantido. Use só onde importa |

## O `snapshot`

Uma leitura longa, em um banco que não para, mistura fichas de antes e de depois. Com `snapshot`, todas são do **mesmo instante**, como uma fotografia. É o que se usa dentro das [transações](/conceitos/transacao-com-varios-documentos), e vale também para buscas avulsas:

```js exemplo
db.contas.find().readConcern("snapshot")
```

> [!nao] `majority` não quer dizer "o mais novo"
>
> Quer dizer "o que não será desfeito". Pode até ser um pouquinho **mais velho** do que o `local`. Para ler a própria escrita, use uma [sessão](/conceitos/sessoes-no-mongodb).

> [!atencao] Deixe o padrão até ter um motivo
>
> A maioria dos sistemas roda bem com `local` no primário e gravação em `majority`. Suba o nível em telas específicas: saldo, estoque, autorização.
