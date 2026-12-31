> [!definicao]
>
> Uma **view** é um pipeline salvo com um nome. Quem consulta acha que é uma coleção, mas ela é **montada na hora**.

> [!analogia] Janela para o quintal
>
> Você não guarda o quintal na sala. A janela mostra **o que está lá agora**, só por aquele pedaço. Quem está na sala não vê o canto da bagunça, e não consegue **mexer** nas plantas pelo vidro.

```animacao
janela-para-o-quintal-mongodb
```

## Criar

```js mongosh
db.funcionarios.insertMany([
  { _id: 1, nome: "Ana", setor: "vendas", salario: 5000, ativo: true },
  { _id: 2, nome: "Beto", setor: "TI", salario: 7000, ativo: false },
  { _id: 3, nome: "Caio", setor: "TI", salario: 6500, ativo: true }
]).acknowledged
db.createView("equipe", "funcionarios", [
  { $match: { ativo: true } },
  { $project: { nome: 1, setor: 1 } }
]).ok
db.equipe.find()
db.equipe.find({ setor: "TI" })
```

O resultado:

```text resposta
[
  { _id: 1, nome: 'Ana', setor: 'vendas' },
  { _id: 3, nome: 'Caio', setor: 'TI' }
]
[ { _id: 3, nome: 'Caio', setor: 'TI' } ]
```

O salário não aparece, nem quem saiu.

## Sempre atual

```js mongosh
db.funcionarios.insertOne({ _id: 4, nome: "Duda", setor: "TI", salario: 8000, ativo: true }).acknowledged
db.equipe.countDocuments()
db.equipe.insertOne({ nome: "Eva" })
```

O resultado:

```text resposta
true
3
MongoServerError: Namespace loja.equipe is a view, not a collection
```

A ficha nova apareceu sozinha. E gravar **pela** view não é permitido.

## Para que serve

| Uso | Exemplo |
| --- | --- |
| Esconder campos | O estagiário só tem permissão na view |
| Dar nome a uma consulta longa | `pedidosEmAtraso` |
| Manter o nome antigo | A coleção mudou, a view imita a de antes |

Para o primeiro caso, dê ao usuário um [papel](/conceitos/papeis-sob-medida-no-mongodb) que lê **só a view**, e não a coleção.

## A velocidade

A view não é mais rápida que a consulta. Cada abertura roda o pipeline. O filtro que você faz nela costuma ser empurrado para dentro, e aí os índices **da coleção** ajudam:

```js mongosh
db.funcionarios.createIndex({ setor: 1 })
JSON.stringify(db.equipe.find({ setor: "TI" }).explain()).includes("setor_1")
```

O resultado:

```text resposta
setor_1
true
```

Se o pipeline tem `$group` ou `$lookup` pesado, cada visita paga de novo. Aí o caminho é a [view materializada](/conceitos/views-materializadas-no-mongodb).

> [!nao] View de view de view
>
> Cada camada parece pequena, e a de cima esconde cinco `$lookup`. Quando ficar lenta, ninguém sabe por quê. Prefira uma camada só.

> [!atencao] Mudar uma view
>
> `db.runCommand({ collMod: "equipe", viewOn: "funcionarios", pipeline: [...] })`. Apagar a view com `drop` não toca nos dados.
