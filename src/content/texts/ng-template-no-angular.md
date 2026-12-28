> [!definicao]
>
> Um **`<ng-template>`** é um pedaço de HTML **guardado**. O Angular o conhece, mas não o desenha até que alguém peça. Ele pode ser desenhado várias vezes, com **dados diferentes**.

> [!analogia] O cortador de biscoito
>
> Ele fica na gaveta. Sozinho, não é biscoito nenhum. Quando você precisa, aperta na massa: sai um. Aperta de novo: sai outro, e cada um pode levar uma cobertura. O `ng-template` é o cortador, e os dados são a cobertura.

```animacao
cortador-de-biscoito-angular
```

## Guardar e usar

```ts etiqueta-dupla.ts
import { NgTemplateOutlet } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-etiqueta-dupla',
  imports: [NgTemplateOutlet],
  template: `
    <ng-template #logo>
      <strong>Bicho Bom</strong>
    </ng-template>

    <header><ng-container [ngTemplateOutlet]="logo" /></header>
    <footer><ng-container [ngTemplateOutlet]="logo" /></footer>
  `,
})
export class EtiquetaDupla {}
```

O logotipo é escrito uma vez e aparece duas. O `#logo` é o [apelido](/conceitos/variaveis-no-template-do-angular) do molde.

O **`<ng-container>`** é um elemento que **não vai para a página**. Ele serve de gancho quando você não quer uma `<div>` a mais.

## O molde que recebe dados

O uso mais valioso: uma lista genérica, em que **quem usa** decide o desenho de cada item.

```ts lista-flexivel.ts
import { NgTemplateOutlet } from '@angular/common';
import { Component, contentChild, input, TemplateRef } from '@angular/core';

@Component({
  selector: 'app-lista-flexivel',
  imports: [NgTemplateOutlet],
  template: `
    <ul>
      @for (item of itens(); track $index) {
        <li>
          <ng-container
            [ngTemplateOutlet]="molde()"
            [ngTemplateOutletContext]="{ $implicit: item, posicao: $index + 1 }"
          />
        </li>
      }
    </ul>
  `,
})
export class ListaFlexivel {
  readonly itens = input.required<string[]>();
  protected readonly molde = contentChild.required(TemplateRef);
}
```

```ts uso-da-lista.ts
import { Component } from '@angular/core';
import { ListaFlexivel } from './lista-flexivel';

@Component({
  selector: 'app-uso-da-lista',
  imports: [ListaFlexivel],
  template: `
    <app-lista-flexivel [itens]="['Pipoca', 'Mingau']">
      <ng-template let-nome let-n="posicao">
        {{ n }}º lugar: <b>{{ nome }}</b>
      </ng-template>
    </app-lista-flexivel>
  `,
})
export class UsoDaLista {}
```

- **`let-n="posicao"`** pega o campo `posicao` do contexto e o chama de `n`.
- **`let-nome`**, sem valor, pega o campo especial **`$implicit`**.
- O [`contentChild`](/conceitos/consultas-no-angular) encontra o molde que veio entre as etiquetas.

A lista cuida de repetir. Quem usa cuida da aparência. Nenhum dos dois invade o outro.

## Três parecidos

| | Aparece sozinho? | Serve para |
| --- | --- | --- |
| `<ng-content>` | Sim, uma vez | Receber [conteúdo pronto](/conceitos/projecao-de-conteudo-no-angular) |
| `<ng-template>` | Não | Guardar um molde e usar depois, com dados |
| `<ng-container>` | O que está dentro, sim | Agrupar sem criar elemento |

> [!sim] ng-template
>
> Lista ou tabela com células personalizadas, menus, janelas que só nascem ao abrir.

> [!nao] Só para esconder algo
>
> Para mostrar ou não, o [@if](/conceitos/if-no-angular) é mais curto e mais claro.

> [!atencao] A que dados o molde tem acesso
>
> Ele enxerga os dados de **onde foi escrito**, e não de onde é desenhado. O que vier de lá precisa entrar pelo contexto. Por isso o template acima não sabe nada da `ListaFlexivel`, a não ser o que ela mandou.
