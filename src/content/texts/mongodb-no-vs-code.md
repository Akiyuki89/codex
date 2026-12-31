> [!definicao]
>
> **MongoDB for VS Code** é a extensão oficial que mostra o banco dentro do editor e roda rascunhos de consultas, os **playgrounds**.

> [!analogia] Fogão dentro da sala de aula
>
> Antes, a turma lia a receita em uma sala e ia cozinhar em outro prédio. Com um fogão na sala, você lê, testa, prova e ajusta **sem sair do lugar**.

```animacao
fogao-na-sala-mongodb
```

## Instalar e conectar

1. No VS Code, abra **Extensões** e procure por `MongoDB for VS Code`. Confira se o autor é a MongoDB.
2. Clique no ícone da folha, na barra lateral.
3. Escolha conectar com uma [string de conexão](/conceitos/string-de-conexao-do-mongodb) e cole a sua.

A árvore mostra bancos, coleções, campos e índices.

## O rascunho

Crie um arquivo que termine em `.mongodb.js`:

```js busca.mongodb.js
use("loja");

db.produtos.find(
  { preco: { $lt: 100 } },
  { _id: 0, nome: 1, preco: 1 }
);
```

Clique no botão de rodar, no alto do editor. O resultado abre ao lado. Se você selecionar só um pedaço, ele roda só o pedaço.

Duas diferenças para o [mongosh](/conceitos/mongosh): escreva `use("loja")`, com parênteses, e o painel mostra apenas o resultado da **última** linha.

## Por que isso é bom em time

```arvore
├── src/  # o código do sistema
└── consultas/  # rascunhos que o time divide
    ├── vendas-do-mes.mongodb.js  # relatório pedido toda semana
    └── clientes-sem-email.mongodb.js  # limpeza de dados
```

Uma consulta útil deixa de morar no histórico do terminal de uma pessoa. Ela entra no Git, com nome e revisão.

## Do rascunho ao código

Selecione a consulta e procure a opção de **exportar para linguagem** no menu. Ele escreve o trecho em Node.js, Python, Java, C# e outras. Revise antes de usar: ele não conhece as regras do seu projeto.

> [!nao] Senha dentro do rascunho
>
> O arquivo vai para o Git, e a senha vai junto. A conexão fica guardada na extensão; o rascunho só diz o nome do banco.

> [!atencao] Olhe a barra de baixo
>
> Ela mostra em qual conexão você está. Antes de rodar algo que apaga ou altera, confira se não está escrito **produção**.
