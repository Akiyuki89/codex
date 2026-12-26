> [!definicao]
>
> Um **resolver** é a função que responde: "qual é o valor **deste campo**?"

> [!analogia] A linha de montagem
>
> O primeiro monta o corpo e passa adiante. O próximo **recebe o que já está pronto** e coloca a sua peça. Se ninguém pediu rádio, quem instala o rádio nem levanta.

## De cima para baixo

```animacao
resolvers-em-camadas
```

```ts resolvers.ts
const resolvers = {
  Query: {
    // Resolver de entrada
    livro: (_pai, { id }, { livros }) => livros.porId(id),
  },
  Livro: {
    // Resolver de campo: "pai" é o livro que veio de cima
    autor: (livro, _args, { autores }) => autores.porId(livro.autorId),
  },
};
```

## Os quatro argumentos

| Ordem | Nome | O que traz |
| --- | --- | --- |
| 1 | `parent` | O objeto do nível de cima |
| 2 | `args` | Os argumentos do campo |
| 3 | `context` | O que é da requisição: usuário, serviços |
| 4 | `info` | Detalhes da consulta. Raramente necessário |

## Os três tipos

| Tipo | Exemplo | Quando você escreve |
| --- | --- | --- |
| **De entrada** (*root*) | `Query.livro` | Sempre |
| **De campo** | `Livro.autor` | Quando o valor vem de outro lugar ou é calculado |
| **Padrão** | `Livro.titulo` | Nunca: o motor lê `livro.titulo` sozinho |

```ts
const resolvers = {
  Livro: {
    // Calculado na hora, só quando pedido
    tempoDeLeitura: (livro: { paginas: number }) => Math.ceil(livro.paginas * 1.5),
  },
};
```

> [!sim] Trabalho sob demanda
>
> Um campo caro, como "livros parecidos", deve ter o **seu próprio resolver**. Assim, só paga quem pede.

> [!atencao] Um resolver por item
>
> Em uma lista de 100 livros, `Livro.autor` roda **100 vezes**. Se ele vai ao banco, são 100 consultas. É o [N+1](/conceitos/problema-n-mais-1).
