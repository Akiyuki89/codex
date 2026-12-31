> [!definicao]
>
> Uma **expressão regular** (*regex*) descreve um **desenho de texto**: "começa com", "termina com", "contém". É o `LIKE` do MongoDB.

> [!analogia] Lista telefônica
>
> "Nomes que **começam** com Mar": você abre no M e acha em segundos. "Nomes que **têm** 'ar' em algum lugar": não há atalho, é preciso ler a lista inteira.

```animacao
lista-telefonica-mongodb
```

## Os três casos comuns

```js mongosh
db.gente.insertMany(["Maria Lima", "Mario Souza", "Ana Maria", "Omar Dias", "marcos reis"].map(nome => ({ nome }))).acknowledged
const nomes = f => db.gente.find(f).toArray().map(g => g.nome).join(", ")
nomes({ nome: /^Mar/ })
nomes({ nome: /Maria/ })
nomes({ nome: /dias$/i })
nomes({ nome: /^mar/i })
```

O resultado:

```text resposta
Maria Lima, Mario Souza
Maria Lima, Ana Maria
Omar Dias
Maria Lima, Mario Souza, marcos reis
```

| Desenho | Quer dizer |
| --- | --- |
| `/^Mar/` | Começa com Mar |
| `/Maria/` | Tem Maria em algum lugar |
| `/dias$/` | Termina com dias |
| `/…/i` | Ignora maiúsculas e minúsculas |

Também dá para escrever `{ $regex: "^Mar", $options: "i" }`, útil quando o texto vem de uma variável.

## Quanto cada um lê

```js mongosh
db.gente.createIndex({ nome: 1 })
const leu = f => db.gente.find(f).explain("executionStats").executionStats.totalKeysExamined
leu({ nome: /^Mar/ })
leu({ nome: /Maria/ })
leu({ nome: /^mar/i })
```

O resultado:

```text resposta
3
5
5
```

São cinco nomes. O "começa com" olhou só o pedaço certo do índice. Os outros dois passaram por **todos**. Com 10 milhões de nomes, a diferença é entre um milissegundo e vários segundos.

## Texto que veio da pessoa

Sinais como `.`, `*` e `(` têm função especial. Alguém digita `C++` e a busca quebra. Proteja antes:

```js escapa.mjs
const escapar = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

console.log(escapar("C++ (básico)"));
```

```bash
node escapa.mjs
```

```text saída
C\+\+ \(básico\)
```

Limite também o tamanho. Um desenho malfeito, vindo de fora, pode prender o banco por muito tempo.

## Quando parar de usar regex

```ramos
O que a pessoa está fazendo?
Digitando o começo de um código -> /^texto/ com índice
Procurando sem ligar para acento e maiúscula -> collation
Buscando palavras em textos -> Índice de texto ou MongoDB Search
Errando a digitação -> MongoDB Search
```

> [!nao] `/^mar/i` achando que é rápido
>
> A letra `i` tira a vantagem do índice: `Mar`, `mar` e `MAR` ficam em lugares diferentes dele. Guarde também o nome em minúsculas, em outro campo, e busque por ele.

> [!atencao] Acento conta
>
> `/jose/` não acha `José`. A letra `i` só cuida de maiúsculas. Para acentos, [collation](/conceitos/collation-no-mongodb) ou busca por texto.
