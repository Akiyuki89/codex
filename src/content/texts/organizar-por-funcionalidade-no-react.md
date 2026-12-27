> [!definicao]
>
> **Organizar por funcionalidade** é guardar juntos todos os arquivos **de um mesmo assunto**: a tela, o hook, a chamada à API e o teste do carrinho ficam na pasta do carrinho.

> [!analogia] O kit do café
>
> Você pode guardar todos os pós em um armário, todos os filtros em outro e todas as colheres em um terceiro. Fica bonito, e fazer um café exige três armários. Ou pode ter **uma caixa do café**, com pó, filtro, colher e xícara. De manhã, com sono, ninguém tem dúvida de qual é melhor.

```animacao
kit-do-cafe-react
```

## Por tipo ou por assunto

Por tipo, o carrinho está espalhado em quatro lugares:

```arvore
src/
├── components/
│   ├── BotaoComprar.tsx
│   ├── ListaDoCarrinho.tsx
│   └── CartaoDeProduto.tsx
├── hooks/
│   ├── useCarrinho.ts
│   └── useProdutos.ts
└── services/
    ├── carrinhoApi.ts
    └── produtosApi.ts
```

Por assunto, está em um:

```arvore
src/
├── app/ # Rotas e providers
│   ├── App.tsx
│   └── rotas.tsx
├── funcionalidades/
│   ├── carrinho/
│   │   ├── index.ts # A porta de entrada
│   │   ├── ListaDoCarrinho.tsx
│   │   ├── ListaDoCarrinho.test.tsx
│   │   ├── carrinhoApi.ts
│   │   └── useCarrinho.ts
│   └── produtos/
│       ├── index.ts
│       ├── CartaoDeProduto.tsx
│       └── useProdutos.ts
└── compartilhado/
    ├── ui/ # Botao, Campo, Modal
    └── formatos.ts
```

Os ganhos aparecem no trabalho: você abre uma pasta e vê tudo. Para **apagar** a funcionalidade, apaga a pasta. E a lista de pastas conta o que o sistema faz, em vez de contar que ele usa hooks.

## A porta de entrada

Cada funcionalidade diz o que os outros podem usar. O resto é assunto interno:

```ts funcionalidades/carrinho/index.ts
export { ListaDoCarrinho } from "./ListaDoCarrinho";
export { useCarrinho } from "./useCarrinho";
```

> [!sim] Pela porta
>
> `import { useCarrinho } from "../carrinho"`

> [!nao] Pela janela
>
> `import { somarItens } from "../carrinho/contas/somar"`. No dia em que o carrinho se reorganizar por dentro, a página de produtos quebra.

Um `index.ts` por funcionalidade basta. Um em cada pastinha cria um labirinto e pode levar o build a carregar mais do que precisa.

## O sentido das setas

```fluxo
app: conhece todas as funcionalidades
funcionalidades: conhecem o compartilhado
compartilhado: não conhece ninguém
```

- O **compartilhado** nunca importa de uma funcionalidade.
- Uma **funcionalidade evita importar outra**. Quando a página precisa das duas, quem junta é o `app`.

Se `carrinho` importa `produtos` e `produtos` importa `carrinho`, eles viraram uma coisa só com dois nomes. O lint segura a regra por você:

```json .oxlintrc.json
{
  "overrides": [
    {
      "files": ["src/compartilhado/**"],
      "rules": {
        "no-restricted-imports": ["error", { "patterns": ["**/funcionalidades/**"] }]
      }
    }
  ]
}
```

O Oxlint já vem no projeto do Vite: acrescente o trecho `overrides` ao arquivo que existe. No ESLint, a regra tem o mesmo nome.

## Quando algo vira compartilhado?

Quando a **terceira** funcionalidade precisar. Com duas, uma cópia pequena ainda é mais barata do que a peça genérica errada. O `Botao` nasce compartilhado. O `CartaoDeProduto`, não: ele conhece produto.

## Mudar aos poucos

1. Crie `funcionalidades/` e mova **um** assunto para lá.
2. Faça o próximo na semana em que for mexer nele.
3. O que sobrar em `components/` é o seu compartilhado, ou é código que ninguém usa.

> [!nao] A arquitetura completa no primeiro dia
>
> Um projeto com três telas não precisa de camadas. Duas pastas e bom senso duram meses. Reorganizar depois é mover arquivos, e o editor corrige os caminhos.

> [!atencao] O teste do novato
>
> Peça a alguém de fora: “mude o texto do carrinho vazio”. Se a pessoa acha o arquivo em um minuto, a organização funciona. Se ela pergunta, o nome da pasta está errado.
