> [!definicao]
>
> **`model`** é uma entrada **de mão dupla**. O pai passa um signal, o filho lê e **também troca**, e os dois ficam sempre iguais. No HTML, escreve-se **`[(valor)]="meuSignal"`**.

> [!analogia] O walkie-talkie
>
> Na entrada comum, o pai fala num **alto-falante**, e o filho só ouve. No model, os dois têm um **rádio** na mesma frequência: qualquer um aperta o botão e fala, e o outro escuta na hora.

```animacao
walkie-talkie-angular
```

## Um seletor de quantidade

```ts seletor-de-dose.ts
import { Component, input, model } from '@angular/core';

@Component({
  selector: 'app-seletor-de-dose',
  template: `
    <button type="button" (click)="mudar(-1)" aria-label="Diminuir">-</button>
    <output>{{ dose() }} ml</output>
    <button type="button" (click)="mudar(1)" aria-label="Aumentar">+</button>
  `,
})
export class SeletorDeDose {
  readonly dose = model(1);
  readonly maximo = input(10);

  protected mudar(passo: number) {
    this.dose.update((d) => Math.min(this.maximo(), Math.max(0, d + passo)));
  }
}
```

```ts receita.ts
import { Component, signal } from '@angular/core';
import { SeletorDeDose } from './seletor-de-dose';

@Component({
  selector: 'app-receita',
  imports: [SeletorDeDose],
  template: `
    <app-seletor-de-dose [(dose)]="dose" [maximo]="5" />
    <p>A receita diz: {{ dose() }} ml</p>
    <button type="button" (click)="dose.set(2)">Dose padrão</button>
  `,
})
export class Receita {
  protected readonly dose = signal(4);
}
```

Clique no `+`: o filho troca, e o texto do pai muda. Clique em “Dose padrão”: o pai troca, e o seletor acompanha.

## Repare: sem parênteses de leitura

Em `[(dose)]="dose"`, você entrega a **caixa**, e não o conteúdo. Se escrevesse `dose()`, passaria um número solto, e o filho não teria onde escrever.

| | Escreva |
| --- | --- |
| Só mostrar | `[dose]="dose()"` |
| Mostrar e deixar trocar | `[(dose)]="dose"` |

O desenho `[( )]` junta os dois que você já conhece: colchetes **entram**, parênteses **saem**. Em inglês, chamam de *banana in a box*, a banana na caixa: parênteses dentro dos colchetes.

## O que acontece por baixo

O `model` cria uma entrada, `dose`, e uma saída, **`doseChange`**. Estas duas linhas são equivalentes:

```html duas-formas.html
<app-seletor-de-dose [(dose)]="dose" />
<app-seletor-de-dose [dose]="dose()" (doseChange)="dose.set($event)" />
```

A segunda serve quando o pai quer **conferir** antes de aceitar.

## Quando usar

> [!sim] Componentes que editam um valor
>
> Seletor de quantidade, estrelas de avaliação, interruptor, abas em que o pai controla qual está aberta.

> [!nao] Dado que o filho só mostra
>
> Use [input](/conceitos/input-no-angular). Quanto menos lugares podem trocar um valor, mais fácil é descobrir quem o trocou.

> [!nao] Uma ação
>
> “Salvar” e “excluir” são avisos, e não valores. Use [output](/conceitos/output-no-angular).

## Em campos de formulário

Os campos do HTML, como `<input>`, não têm `model`. Para ligá-los a um signal existem os [Signal Forms](/conceitos/signal-forms). E um componente com um model chamado **`value`** já serve como [campo de formulário](/conceitos/controles-personalizados-no-angular), sem mais nada.

> [!atencao] Funciona sem o pai
>
> Se ninguém passar `dose`, o componente usa o valor inicial e segue sozinho, com sua própria caixa. Um componente assim serve nos dois modos: controlado por fora ou independente.
