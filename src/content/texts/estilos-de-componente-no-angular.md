> [!definicao]
>
> O CSS que você escreve em `styles` ou `styleUrl` vale **só para o template daquele componente**. Um `p { color: red }` não pinta os parágrafos do vizinho. Isso se chama **encapsulamento de estilos**.

> [!analogia] A cerca entre os quintais
>
> Você pinta o seu muro de azul, e o do vizinho continua branco. A **cerca** separa os quintais. A chuva, porém, cai nos dois: é o `styles.css`, o estilo do site inteiro. E se quiser combinar as cores, você **conversa** com o vizinho, em vez de pular a cerca.

```animacao
cerca-entre-quintais-angular
```

## O que acontece por baixo

```ts cartao.ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-cartao',
  template: `<p class="nome">Pipoca</p>`,
  styles: `
    .nome {
      color: seagreen;
    }
  `,
})
export class Cartao {}
```

Na montagem, o Angular põe um atributo inventado no HTML e o mesmo atributo no CSS:

```html
<p class="nome" _ngcontent-ng-c1234567>Pipoca</p>
<style>.nome[_ngcontent-ng-c1234567] { color: seagreen; }</style>
```

O número muda de projeto para projeto. É por isso que a regra só acha **aquele** `<p>`. Não use esses atributos no seu CSS nem em testes.

## Onde escrever cada coisa

| Lugar | Vale para |
| --- | --- |
| `styles` ou `styleUrl` | O template deste componente |
| `:host` | A própria [etiqueta](/conceitos/elemento-host-no-angular) dele |
| `src/styles.css` | O site inteiro: fontes, cores, espaços |

O global **entra** nos componentes. A cerca só impede o caminho contrário.

## Estilizar um filho

O problema clássico: você quer mudar a cor de algo **dentro** de um componente filho, e o seu CSS não chega lá. O caminho limpo é o filho oferecer uma [variável CSS](/conceitos/variaveis-css):

```ts etiqueta.ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-etiqueta',
  template: `<span><ng-content /></span>`,
  styles: `
    span {
      background: var(--etiqueta-fundo, lightgray);
      border-radius: 999px;
      padding: 0.2rem 0.6rem;
    }
  `,
})
export class Etiqueta {}
```

```ts painel.ts
import { Component } from '@angular/core';
import { Etiqueta } from './etiqueta';

@Component({
  selector: 'app-painel',
  imports: [Etiqueta],
  template: `<app-etiqueta class="urgente">Urgente</app-etiqueta>`,
  styles: `
    .urgente {
      --etiqueta-fundo: tomato;
    }
  `,
})
export class Painel {}
```

Variáveis CSS **atravessam a cerca**, porque passam de pai para filho no HTML. O filho decide o que pode ser mudado; o pai só escolhe o valor.

> [!sim] Outras portas
>
> Uma [entrada](/conceitos/input-no-angular), como `tipo="urgente"`, para variações com nome. O [ng-content](/conceitos/projecao-de-conteudo-no-angular), para deixar o pai entregar o próprio HTML, que leva o estilo **dele**.

> [!nao] `::ng-deep`
>
> Ele desliga a cerca daquele ponto em diante. A regra passa a valer para qualquer coisa abaixo, inclusive o que você não conhece. A equipe do Angular desaconselha o uso novo e só o mantém por compatibilidade.

## Mudar a cerca

| `encapsulation` | Comportamento |
| --- | --- |
| `Emulated`, o padrão | A cerca com atributos |
| `None` | Sem cerca: o CSS vira global |
| `ShadowDom` | A cerca do próprio navegador, com [Shadow DOM](/conceitos/shadow-dom-declarativo) |

O `None` serve para um componente que estiliza HTML vindo de fora, como o texto de um editor. Dê um prefixo às classes, já que elas valem no site todo.

## Sass, Tailwind e tamanho

A CLI entende [Sass](/tecnologias/sass) sem instalar nada: crie o projeto com `--style=scss`, ou dê ao arquivo o final `.scss`. O [Tailwind](/tecnologias/tailwindcss) entra com `ng add tailwindcss`, e convive bem com as regras acima.

> [!nao] Um estilo de componente enorme
>
> O projeto novo avisa quando passa de 4 kB e **falha** em 8 kB. Quase sempre é um tema inteiro importado dentro do componente. Leve para o global.

> [!atencao] Estilo que não aparece
>
> Antes de culpar a cerca, inspecione o elemento. Se a regra está lá, riscada, é outra regra mais forte. Se nem está lá, o elemento é de **outro template**.
