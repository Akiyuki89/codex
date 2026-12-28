> [!definicao]
>
> Uma **diretiva estrutural** decide se um pedaço do HTML **existe na página**. Você a reconhece pelo **asterisco**: `*appSePode`. O elemento vira um molde, e a diretiva cria a cópia quando achar certo.

> [!analogia] A cortina do provador
>
> A roupa está separada, mas a cabine está fechada. Um atendente confere se é sua vez e só então **abre a cortina**. O molde é a roupa separada; a diretiva é o atendente, que decide se aquilo aparece ou não.

```animacao
cortina-do-provador-angular
```

## O que o asterisco faz

O asterisco é um atalho. Estas duas formas são a mesma coisa:

```html
<button *appSePode="'excluir'">Excluir</button>

<ng-template [appSePode]="'excluir'">
  <button>Excluir</button>
</ng-template>
```

Você já sabe que [ng-template](/conceitos/ng-template-no-angular) guarda um molde e não mostra nada. O asterisco escreve o `ng-template` por você.

## Uma diretiva de permissão

```ts se-pode.ts
import { Directive, TemplateRef, ViewContainerRef, effect, inject, input } from '@angular/core';
import { Permissoes } from './permissoes';

@Directive({ selector: '[appSePode]' })
export class SePode {
  readonly appSePode = input.required<string>();

  private readonly permissoes = inject(Permissoes);
  private readonly molde = inject(TemplateRef);
  private readonly lugar = inject(ViewContainerRef);

  constructor() {
    effect(() => {
      this.lugar.clear();
      if (this.permissoes.lista().includes(this.appSePode())) {
        this.lugar.createEmbeddedView(this.molde);
      }
    });
  }
}
```

```ts permissoes.ts
import { Service, signal } from '@angular/core';

@Service()
export class Permissoes {
  readonly lista = signal<string[]>(['ver']);
}
```

São três peças: o **`TemplateRef`** é o molde, o **`ViewContainerRef`** é o lugar na página, e o [effect](/conceitos/effect-no-angular) refaz a decisão quando a permissão muda. O `Permissoes` é um [serviço](/conceitos/servicos-no-angular), assunto do próximo módulo.

```ts ficha.ts
import { Component, inject } from '@angular/core';
import { Permissoes } from './permissoes';
import { SePode } from './se-pode';

@Component({
  selector: 'app-ficha',
  imports: [SePode],
  template: `
    <p>Ficha da Pipoca</p>
    <button *appSePode="'excluir'">Excluir ficha</button>
    <button (click)="permissoes.lista.set(['ver', 'excluir'])">Entrar como chefe</button>
  `,
})
export class Ficha {
  protected readonly permissoes = inject(Permissoes);
}
```

O botão de excluir só passa a existir depois do clique. Antes, ele não está escondido: **não está no HTML**.

> [!nao] Isso não é segurança
>
> Quem sabe abrir o navegador chama o servidor direto. A tela esconde por gentileza; quem [barra de verdade](/conceitos/seguranca-no-angular) é o servidor.

## Entregar dados ao molde

O segundo argumento de `createEmbeddedView` é o **contexto**: valores que o HTML recebe com `let`.

```ts repetir.ts
import { Directive, TemplateRef, ViewContainerRef, effect, inject, input } from '@angular/core';

interface ContextoRepetir {
  $implicit: number;
}

@Directive({ selector: '[appRepetir]' })
export class Repetir {
  readonly appRepetir = input.required<number>();
  private readonly molde = inject<TemplateRef<ContextoRepetir>>(TemplateRef);
  private readonly lugar = inject(ViewContainerRef);

  constructor() {
    effect(() => {
      this.lugar.clear();
      for (let i = 1; i <= this.appRepetir(); i++) {
        this.lugar.createEmbeddedView(this.molde, { $implicit: i });
      }
    });
  }

  static ngTemplateContextGuard(_: Repetir, contexto: unknown): contexto is ContextoRepetir {
    return true;
  }
}
```

Uso: `<li *appRepetir="3; let n">Dose {{ n }}</li>`. A função estática **`ngTemplateContextGuard`** nunca roda: ela só conta ao compilador que `n` é um número.

## Quando criar a sua

> [!sim] Uma regra que se repete no projeto inteiro
>
> Permissão, recurso liberado por plano, tamanho de tela.

> [!nao] Condição ou lista comum
>
> Use [@if](/conceitos/if-no-angular) e [@for](/conceitos/for-e-track-no-angular). São mais curtos, têm `@else` e `@empty`, e não pedem `imports`.

> [!nao] Duas no mesmo elemento
>
> Só cabe **um** asterisco por elemento. Para duas, envolva com `<ng-container>`.

> [!atencao] E o `*ngIf`?
>
> Era a diretiva estrutural mais famosa. `*ngIf`, `*ngFor` e `*ngSwitch` estão obsoletas desde a versão 20. Ainda funcionam, e você as verá em [código antigo](/conceitos/sintaxe-antiga-do-angular).
