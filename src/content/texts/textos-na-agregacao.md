> [!definicao]
>
> As **expressões de texto** montam, cortam e limpam palavras dentro do banco, sem levar as fichas para o programa.

> [!analogia] Recortar e colar
>
> Com tesoura e cola você faz qualquer aviso: corta um pedaço daqui, cola ali, apaga um borrão. E, se um dos pedaços **não existe**, não há o que colar.

```animacao
recortar-e-colar-mongodb
```

## O dia a dia

```js mongosh
db.pessoas.insertMany([
  { _id: 1, nome: "Ana", sobrenome: "Lima", email: "  Ana.Lima@Exemplo.com ", tags: "café, mar" },
  { _id: 2, nome: "Beto", email: "beto@teste.com", tags: "livros" }
]).acknowledged
db.pessoas.aggregate([
  { $set: { email: { $toLower: { $trim: { input: "$email" } } } } },
  { $project: {
    completo: { $concat: ["$nome", " ", { $ifNull: ["$sobrenome", ""] }] },
    provedor: { $last: { $split: ["$email", "@"] } },
    inicial: { $toUpper: { $substrCP: ["$nome", 0, 1] } },
    tags: { $split: ["$tags", ", "] }
  } }
])
```

O resultado:

```text resposta
[
  {
    _id: 1,
    completo: 'Ana Lima',
    provedor: 'exemplo.com',
    inicial: 'A',
    tags: [ 'café', 'mar' ]
  },
  {
    _id: 2,
    completo: 'Beto ',
    provedor: 'teste.com',
    inicial: 'B',
    tags: [ 'livros' ]
  }
]
```

## A caixa de ferramentas

| Quero | Uso |
| --- | --- |
| Juntar | `$concat` |
| Separar | `$split` |
| Minúsculas e maiúsculas | `$toLower`, `$toUpper` |
| Tirar espaços das pontas | `$trim`, `$ltrim`, `$rtrim` |
| Um pedaço, por posição | `$substrCP: [texto, início, quantos]` |
| Tamanho | `$strLenCP` |
| Trocar todos | `$replaceAll: { input, find, replacement }` |
| Achar um padrão | `$regexMatch`, `$regexFind`, `$regexFindAll` |

O final **CP** conta **letras**. As versões em *Bytes* contam o espaço na memória, e "café" tem 4 letras e 5 bytes.

## Esconder parte de um dado

```js mongosh
db.pessoas.aggregate([
  { $project: { _id: 0, email: { $trim: { input: "$email" } } } },
  { $project: { escondido: { $concat: [
    { $substrCP: ["$email", 0, 2] }, "***@", { $last: { $split: ["$email", "@"] } }
  ] } } }
])
```

O resultado:

```text resposta
[
  { escondido: 'An***@Exemplo.com' },
  { escondido: 'be***@teste.com' }
]
```

## Extrair com regex

```js mongosh
db.recados.insertOne({ texto: "Ligar para 13 99999-1234 amanhã" }).acknowledged
db.recados.aggregate([
  { $project: { _id: 0, fone: { $getField: { field: "match", input: { $regexFind: { input: "$texto", regex: /\d{4,5}-\d{4}/ } } } } } }
])
```

O resultado:

```text resposta
[ { fone: '99999-1234' } ]
```

> [!nao] `null` contamina o `$concat`
>
> Sem o `$ifNull`, o Beto, que não tem sobrenome, ficaria com `completo: null`, e não "Beto". É o susto mais comum aqui.

> [!atencao] Limpe na entrada
>
> Se toda consulta precisa de `$trim` e `$toLower`, o lugar da limpeza é a **gravação**. Arrume as fichas antigas de uma vez, com um [update com pipeline](/conceitos/atualizar-com-pipeline).
