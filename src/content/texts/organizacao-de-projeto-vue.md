> [!definicao]
>
> Organizar é decidir **onde cada coisa mora**, para que qualquer pessoa ache um arquivo sem perguntar. A regra que mais ajuda: o que **muda junto** fica **junto**.

> [!analogia] O armário por ocasião
>
> Dá para guardar todas as meias numa gaveta e todas as camisas em outra. Mas, para a natação, você abre cinco gavetas. Com uma **mochila de natação** pronta, abre uma só. Pastas por assunto são mochilas prontas.

```animacao
mochila-de-natacao-vuejs
```

## Pequeno: por tipo

A estrutura do [create-vue](/conceitos/estrutura-do-projeto-vue), com `components`, `views`, `stores` e `composables`, serve bem até algumas dezenas de arquivos. Não complique antes.

## Grande: por assunto

```arvore
src/
├── app/  # main, router, layout geral
├── assuntos/
│   ├── carrinho/
│   │   ├── CarrinhoPagina.vue
│   │   ├── CarrinhoItem.vue
│   │   ├── carrinhoStore.ts
│   │   ├── carrinhoApi.ts
│   │   └── index.ts  # o que os outros podem usar
│   └── catalogo/
└── comum/  # sem saber o que é uma planta
    ├── BaseBotao.vue
    ├── BaseJanela.vue
    └── useAtraso.ts
```

Mudou o carrinho? Tudo está numa pasta. Acabou o carrinho? Apague a pasta.

## O caminho de mão única

**Quem pode usar quem**

```fluxo
app
assuntos
comum
```

O `comum` **não** importa de `assuntos`, e um assunto só usa outro pelo `index.ts` dele. Quando dois assuntos precisam da mesma peça, ela desce para o `comum`.

## Quem faz o quê

| Peça | Faz | Não faz |
| --- | --- | --- |
| Página | Lê a rota, busca e monta | Regras de negócio |
| Componente de tela | Recebe props, avisa por eventos | Chamar a API |
| Composable | Lógica com estado | Desenhar |
| Store | Estado de várias telas | Guardar o que é de uma só |
| Arquivo de API | Falar com o servidor | Conhecer o Vue |

Com isso, os [testes](/conceitos/testes-no-vue) ficam curtos: cada peça se testa sozinha.

## Nomes

- Componentes com **duas palavras**: `CarrinhoItem`, não `Item`. Evita bater com etiquetas do HTML.
- O geral primeiro: `CarrinhoItem`, `CarrinhoTotal`. Em ordem alfabética, eles ficam juntos.
- `Base` nos genéricos, `use` nos composables, `Store` no fim das stores.

## Quando dividir um componente

> [!sim] Há um motivo
>
> Um trecho se repete, tem estado próprio ou você consegue dar um **nome claro** a ele.

> [!nao] Só pelo tamanho
>
> Quinze arquivos de dez linhas, que só fazem sentido juntos, cansam mais que um de 150.

> [!atencao] Ferramentas no lugar de discussão
>
> Deixe formatação e estilo para o ESLint com o `eslint-plugin-vue` e um formatador, ambos conferidos na integração contínua. A revisão fica para o que importa.
