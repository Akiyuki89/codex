> [!definicao]
>
> **`mongoimport`** lê um arquivo e guarda as fichas em uma coleção. **`mongoexport`** faz o contrário.

> [!analogia] Mudança de escola
>
> A secretaria antiga imprime a lista de alunos. A nova recebe a lista e preenche as fichas. O papel no meio do caminho é o que as duas escolas **sabem ler**.

```animacao
mudanca-de-escola-mongodb
```

## Trazer um JSON

```json produtos.json
[
  { "_id": 1, "nome": "Caneca", "preco": 30 },
  { "_id": 2, "nome": "Boné", "preco": 50 }
]
```

O arquivo é uma lista, com colchetes. Avise com `--jsonArray`:

```bash
mongoimport --db loja --collection produtos --file produtos.json --jsonArray
```

```text saída
connected to: mongodb://localhost/
2 document(s) imported successfully. 0 document(s) failed to import.
```

Se o arquivo tem **uma ficha por linha**, sem colchetes, tire o `--jsonArray`.

## Trazer uma planilha

Salve a planilha como CSV:

```csv clientes.csv
nome,idade,cadastro
Bia,31,2026-03-10
Caio,24,2026-07-02
```

A primeira linha tem os nomes das colunas. Tire essa linha, porque os nomes vão no comando:

```bash
tail -n +2 clientes.csv > sem-titulo.csv
```

Sem ajuda, o programa não sabe o que é data. Diga o tipo de cada coluna:

```bash
mongoimport --db loja --collection clientes --type csv --file sem-titulo.csv \
  --columnsHaveTypes \
  --fields "nome.string(),idade.int32(),cadastro.date(2006-01-02)"
```

Confira o resultado:

```js mongosh
db.clientes.find({}, { _id: 0 })
```

O resultado:

```text resposta
[
  {
    nome: 'Bia',
    idade: 31,
    cadastro: ISODate('2026-03-10T00:00:00.000Z')
  },
  {
    nome: 'Caio',
    idade: 24,
    cadastro: ISODate('2026-07-02T00:00:00.000Z')
  }
]
```

O estranho `2006-01-02` não é uma data sua. É o **modelo** que o programa usa para entender "ano-mês-dia". Vem da linguagem Go, em que ele foi escrito.

## Atualizar o que já existe

| Modo | Se o `_id` já existe |
| --- | --- |
| `--mode insert` (padrão) | Reclama de repetido e segue |
| `--mode upsert` | Troca a ficha inteira |
| `--mode merge` | Junta os campos novos aos antigos |
| `--mode delete` | Apaga as fichas que combinam |

Para comparar por outro campo, some `--upsertFields email`.

## Levar para um arquivo

```bash
mongoexport --db loja --collection produtos --type csv --fields nome,preco --out lista.csv
```

```text lista.csv
nome,preco
Caneca,30
Boné,50
```

Com `--query '{ "preco": { "$gte": 50 } }'` ele leva só uma parte.

> [!nao] Usar como cópia de segurança
>
> O JSON não guarda índices, regras da coleção nem usuários. Para cópia e restauração existe o [mongodump](/conceitos/mongodump-e-mongorestore).

> [!atencao] `--drop` apaga antes
>
> Ele remove a coleção de destino e começa do zero. Ótimo no estudo. Em produção, confira duas vezes o nome do banco.
