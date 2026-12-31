> [!definicao]
>
> No modo **em ordem** (*ordered*), o banco guarda uma ficha depois da outra e **para** no primeiro erro. No modo **fora de ordem**, ele tenta todas e no fim conta quais falharam.

> [!analogia] Fila da catraca
>
> Em ordem: o bilhete de alguém falha e a fila **inteira** para atrás. Fora de ordem: quem tem problema sai para o lado, e os outros passam.

```animacao
fila-da-catraca-mongodb
```

## Em ordem

A segunda ficha repete o `_id`:

```js mongosh
db.a.insertMany([
  { _id: 1, nome: "Ana" },
  { _id: 1, nome: "repetida" },
  { _id: 2, nome: "Caio" },
  { _id: 3, nome: "Duda" }
])
db.a.find().toArray().map(f => f.nome)
```

O resultado:

```text resposta
MongoBulkWriteError: E11000 duplicate key error collection: loja.a index: _id_ dup key: { _id: 1 }
[ 'Ana' ]
```

Só a Ana entrou. O Caio e a Duda, que estavam certos, ficaram de fora porque vinham **depois** do erro.

## Fora de ordem

```js mongosh
db.b.insertMany([
  { _id: 1, nome: "Ana" },
  { _id: 1, nome: "repetida" },
  { _id: 2, nome: "Caio" },
  { _id: 3, nome: "Duda" }
], { ordered: false })
db.b.find().toArray().map(f => f.nome)
```

O resultado:

```text resposta
MongoBulkWriteError: E11000 duplicate key error collection: loja.b index: _id_ dup key: { _id: 1 }
[ 'Ana', 'Caio', 'Duda' ]
```

O erro ainda aparece, mas todas as fichas boas entraram.

## Saber o que falhou

```js mongosh
try {
  db.b.insertMany([{ _id: 2 }, { _id: 4 }, { _id: 3 }], { ordered: false })
} catch (e) {
  print("entraram:", e.result.insertedCount)
  print("falharam:", e.writeErrors.map(w => w.err.op._id).join(", "))
}
```

O resultado:

```text resposta
entraram: 1
falharam: 2, 3
```

## Qual usar?

```ramos
O que acontece se uma ficha falhar?
As próximas dependem dela -> Em ordem, o padrão
Cada ficha é independente -> Fora de ordem
Estou repetindo uma importação que caiu no meio -> Fora de ordem, com _id fixo
Ou entram todas, ou nenhuma -> Transação
```

O terceiro caso é valioso. Se cada linha do arquivo tem um `_id` próprio, basta rodar tudo de novo: as que já entraram falham por repetição, e as que faltavam entram.

> [!nao] Achar que o erro desfez tudo
>
> Nos dois modos, as fichas que entraram antes do erro **ficam**. Para "tudo ou nada", use uma [transação](/conceitos/transacao-com-varios-documentos).

> [!atencao] Fora de ordem não é sorteio
>
> O nome assusta, mas ele só quer dizer que o banco **pode** guardar em outra ordem, ou ao mesmo tempo em servidores diferentes. Se a ordem de chegada importa, coloque uma data na ficha.
