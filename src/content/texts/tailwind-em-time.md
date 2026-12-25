> [!analogia] A cozinha do restaurante
>
> Cada cozinheiro tem o seu estilo, mas o sal fica **sempre no mesmo lugar**. Ninguém perde tempo procurando, e quem chega novo se acha em um dia.

## Os combinados

| Assunto | Combinado |
| --- | --- |
| Ordem das classes | O Prettier decide |
| Cores | Só as com nome, do tema |
| Colchetes | Só com motivo. Apareceu três vezes, vira tema |
| `@apply` | Só para HTML de terceiros |
| Repetição | Componente |
| Estado | `aria-*` e `data-*` antes de classe condicional |

## Prefixo, para conviver

Migrando de Bootstrap ou publicando um widget em site alheio:

```css
@import "tailwindcss" prefix(tw);
```

```html
<div class="tw:flex tw:bg-red-700 tw:hover:bg-red-800">
```

O prefixo vem **primeiro**, como se fosse uma variante.

## Tema compartilhado

```css packages/tema/tema.css
@theme {
  --color-marca: #5b3fa0;
  --radius-cartao: 1rem;
}
```

```css apps/loja/app.css
@import "tailwindcss";
@import "../../packages/tema/tema.css";
@source "../../packages/ui/src";
```

O `@source` é para o Tailwind achar as classes usadas no pacote de componentes.

## Lista de classes muito longa

1. Dá para dividir em dois elementos com nome?
2. Alguma classe é o valor padrão e pode sair?
3. É um componente que já se repete?
4. Se nada disso, quebre em linhas por assunto: layout, cor, estado.

> [!nao] Medir pela quantidade de classes
>
> Quinze classes claras são melhores do que uma `.card-novo-2` que ninguém sabe onde mais é usada.
