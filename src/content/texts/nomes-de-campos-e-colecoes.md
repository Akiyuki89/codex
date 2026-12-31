> [!definicao]
>
> Os **nomes** de coleções e campos são livres, com poucas proibições. Como o banco não corrige ninguém, o padrão precisa ser um **combinado do time**.

> [!analogia] Potes de tempero
>
> Um pote diz "Orégano", outro "oregano", outro "Orég.". São três potes do mesmo tempero, cada um com um pouco. Na hora de cozinhar, você abre um e acha que **acabou**.

```animacao
potes-de-tempero-mongodb
```

## O estrago de dois nomes

```js mongosh
db.clientes.insertMany([
  { nome: "Bia", dataNascimento: "1990-05-12" },
  { nome: "Caio", data_nascimento: "1988-01-30" },
  { nome: "Duda", DataNascimento: "2001-09-02" }
]).acknowledged
db.clientes.countDocuments({ dataNascimento: { $exists: true } })
```

O resultado:

```text resposta
1
```

Três clientes têm data de nascimento. O banco acha **uma**. Para ele, são três campos diferentes.

## Um padrão que funciona

| Coisa | Combinado | Exemplo |
| --- | --- | --- |
| Coleção | Plural, minúsculas | `pedidos` |
| Coleção com duas palavras | Um estilo só | `itensDevolvidos` |
| Campo | Singular | `nome` |
| Lista | Plural | `telefones` |
| Data | Diga o que aconteceu | `criadoEm`, `pagoEm` |
| Verdadeiro ou falso | Pergunta de sim ou não | `ativo`, `temFoto` |
| Valor com unidade | A unidade no nome | `pesoGramas`, `precoCentavos` |
| Ligação com outra ficha | O nome mais `Id` | `clienteId` |

Siga o estilo da sua linguagem: `camelCase` em JavaScript e Java, `snake_case` em Python e Ruby. Vale mais a **constância** do que a escolha.

## O que não dá

- Nome de coleção com `$`, sem nenhuma letra ou começando com `system.`.
- Nome de campo sem nenhuma letra não é proibido, mas não faça.
- `_id` já tem dono.

E o que dá, mas atrapalha:

- **Ponto** no nome do campo: confunde com [caminho](/conceitos/documentos-aninhados).
- **Cifrão** no começo: confunde com operador.
- **Acento e espaço**: obrigam aspas em todo lugar e erram fácil no teclado.

## Consertar um nome

```js mongosh
db.clientes.updateMany({}, { $rename: { data_nascimento: "dataNascimento", DataNascimento: "dataNascimento" } })
```

O resultado:

```text resposta
MongoServerError: Updating the path 'dataNascimento' would create a conflict at 'dataNascimento'
```

O banco não deixa dois campos virarem o mesmo em um comando só. Faça um de cada vez:

```js mongosh
db.clientes.updateMany({ data_nascimento: { $exists: true } }, { $rename: { data_nascimento: "dataNascimento" } }).modifiedCount
db.clientes.updateMany({ DataNascimento: { $exists: true } }, { $rename: { DataNascimento: "dataNascimento" } }).modifiedCount
db.clientes.countDocuments({ dataNascimento: { $exists: true } })
```

O resultado:

```text resposta
1
1
3
```

> [!nao] Encurtar para economizar
>
> `dn`, `pc`, `qt`: em seis meses ninguém sabe o que é. O banco comprime os dados no disco, então a economia é pequena. Só pense nisso com centenas de milhões de fichas minúsculas.

> [!atencao] Descubra os nomes que existem
>
> Em uma coleção antiga, liste todos os campos em uso. Os quase iguais saltam aos olhos: `db.clientes.aggregate([{ $project: { c: { $objectToArray: "$$ROOT" } } }, { $unwind: "$c" }, { $sortByCount: "$c.k" }])`.
