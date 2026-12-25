> [!analogia] A planta antes do tijolo
>
> O Sass é um ótimo tijolo. Só que tijolo bom não diz onde fica a cozinha. Quem diz é a planta: é ela que esta página monta.

## As três decisões

1. **Onde mora?** As [pastas](/conceitos/pastas-no-sass).
2. **Como se chama?** Uma convenção, como o [BEM](/conceitos/bem-com-sass), ou CSS Modules.
3. **Quem vence?** As [camadas da cascata](/conceitos/camadas-da-cascata), com `@layer`.

## A direção das dependências

```fluxo
tokens
mixins e funções
base
layout
componentes
páginas
```

Cada um pode usar o que está à esquerda, e nunca à direita. Se um token precisa de um botão, algo está no lugar errado.

## Camadas resolvem a briga

```scss
@layer reset, base, layout, componentes, utilitarios;

@layer base {
  a { color: teal; }
}

@layer componentes {
  .botao { color: white; }
}
```
```css
@layer reset, base, layout, componentes, utilitarios;
@layer base {
  a {
    color: teal;
  }
}
@layer componentes {
  .botao {
    color: white;
  }
}
```

A camada declarada por último vence, **mesmo com um seletor mais fraco**. Acaba a disputa de `!important`.

## Código de terceiros dentro de uma camada

```scss
@use "sass:meta";

@layer terceiros {
  @include meta.load-css("calendario");
}
```

`meta.load-css` coloca o CSS de outro arquivo exatamente ali. O `@use`, que fica no topo, não consegue.

> [!sim] Meia página de regras
>
> - Um componente por arquivo, com o nome da classe
> - Cor e espaço só vêm dos tokens
> - No máximo três níveis de aninhamento
> - `!important` só na camada de utilitários

> [!nao] Copiar a arquitetura do vizinho
>
> A de uma empresa com cinquenta times resolve os problemas **deles**. Escolha pelo que dói no seu projeto.
