> [!definicao]
>
> O **índice de texto** quebra os textos em **palavras** e permite achar as fichas que têm certas palavras, com uma nota de relevância.

> [!analogia] Índice remissivo automático
>
> Em vez de alguém escolher os assuntos, uma máquina anota **todas** as palavras do livro, com a página de cada uma. Ignora "de", "o" e "para". E junta "correr" e "correndo" na mesma linha.

```animacao
indice-remissivo-mongodb
```

## Criar e buscar

```js mongosh
db.artigos.insertMany([
  { _id: 1, titulo: "Corrida para iniciantes", texto: "Comece correndo pouco" },
  { _id: 2, titulo: "Café coado", texto: "A água não pode ferver" },
  { _id: 3, titulo: "Corrida e café", texto: "Tomar café antes de correr" }
]).acknowledged
db.artigos.createIndex(
  { titulo: "text", texto: "text" },
  { weights: { titulo: 5 }, default_language: "portuguese", name: "busca" }
)
const buscar = q => db.artigos.find({ $text: { $search: q } }).toArray().map(a => a._id).sort()
buscar("CAFE")
buscar("corrida café")
buscar('"antes de correr"')
buscar("café -corrida")
```

O resultado:

```text resposta
[ 2, 3 ]
[ 1, 2, 3 ]
[ 3 ]
[ 2 ]
```

1. "CAFE" achou "café": maiúsculas e acentos não importam.
2. Com espaço, é **ou**: qualquer uma das palavras.
3. Com aspas, a frase precisa aparecer.
4. O hífen tira as fichas com aquela palavra.

`weights` faz o título valer cinco vezes mais na nota.

## Os mais relevantes primeiro

```js mongosh
const achados = db.artigos.find({ $text: { $search: "corrida café" } }, { titulo: 1, nota: { $meta: "textScore" } })
achados.sort({ nota: { $meta: "textScore" } }).toArray().map(a => `${a.titulo}: ${a.nota.toFixed(1)}`)
```

O resultado:

```text resposta
[
  'Corrida e café: 8.8',
  'Corrida para iniciantes: 4.4',
  'Café coado: 3.8'
]
```

O artigo com as duas palavras no título veio na frente.

## Os limites

```js mongosh
buscar("coa")
buscar("cafeh")
```

O resultado:

```text resposta
[]
[]
```

"coa", um pedaço de "coado", e "cafeh", com erro de digitação: nada.

| | Índice de texto | [MongoDB Search](/conceitos/search-no-mongodb) |
| --- | --- | --- |
| Vem no servidor | Sim | É um serviço à parte |
| Erro de digitação | Não | Sim |
| Sugerir enquanto digita | Não | Sim |
| Destacar o trecho | Não | Sim |
| Índices por coleção | Um | Vários |

## Onde ele cabe

Uma busca interna, um painel administrativo, um blog pequeno. Para a busca principal de uma loja, veja [qual busca escolher](/conceitos/indice-de-texto-ou-mongodb-search).

> [!nao] Idioma errado
>
> O padrão é o **inglês**. Sem `default_language: "portuguese"`, "corrida" e "corridas" não se juntam, e palavras como "de" entram no índice.

> [!atencao] Ele é pesado
>
> Um texto longo gera centenas de entradas. Coloque só os campos em que as pessoas procuram: título e resumo costumam bastar.
