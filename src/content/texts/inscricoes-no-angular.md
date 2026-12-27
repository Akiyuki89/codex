> [!definicao]
>
> Uma **inscrição** (*subscription*) é a ligação aberta por um `subscribe`. Se o fluxo não acaba sozinho, ela continua viva **depois que o componente saiu da tela**. Isso se chama **vazamento de memória**.

> [!analogia] A torneira aberta
>
> Você saiu de casa e deixou a torneira aberta. Ninguém está usando a água, mas ela corre, e a conta chega. Entrar e sair dez vezes deixa **dez torneiras** abertas. Cancelar a inscrição é fechar a torneira ao sair.

```animacao
torneira-aberta-angular
```

## O vazamento

```ts com-vazamento.ts
import { Component, signal } from '@angular/core';
import { interval } from 'rxjs';

@Component({ selector: 'app-com-vazamento', template: `{{ segundos() }}` })
export class ComVazamento {
  protected readonly segundos = signal(0);

  constructor() {
    interval(1000).subscribe(() => this.segundos.update((s) => s + 1));
  }
}
```

O `interval` nunca termina. Tirou o componente da tela, e ele segue contando, segurando o componente inteiro na memória.

## Saída 1: toSignal

```ts com-signal.ts
import { Component } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { timer } from 'rxjs';

@Component({ selector: 'app-com-signal', template: `{{ segundos() }}` })
export class ComSignal {
  protected readonly segundos = toSignal(timer(0, 1000), { initialValue: 0 });
}
```

O **`toSignal`** assina, guarda o último valor e **cancela** quando o componente morre. É a primeira escolha quando o valor vai para a tela. Veja [RxJS com signals](/conceitos/rxjs-com-signals-no-angular).

## Saída 2: o pipe async

```ts com-async.ts
import { AsyncPipe } from '@angular/common';
import { Component } from '@angular/core';
import { of } from 'rxjs';

@Component({
  selector: 'app-com-async',
  imports: [AsyncPipe],
  template: `
    @if (pet$ | async; as pet) {
      <p>{{ pet.nome }}</p>
    }
  `,
})
export class ComAsync {
  protected readonly pet$ = of({ nome: 'Pipoca' });
}
```

O `async` faz o mesmo, direto no HTML. Antes do primeiro valor, ele vale `null`, e o `as pet` dá um nome para usar dentro do bloco.

> [!nao] Dois `async` no mesmo fluxo
>
> São **duas assinaturas**. Se for uma chamada HTTP, são duas idas ao servidor. Use um só, com `as`.

## Saída 3: takeUntilDestroyed

Quando você precisa **fazer** algo a cada valor, assine à mão e ponha a trava:

```ts com-trava.ts
import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Chamadas } from './chamadas';

@Component({ selector: 'app-com-trava', template: `<button (click)="ouvir()">Ouvir</button>` })
export class ComTrava {
  private readonly chamadas = inject(Chamadas);
  private readonly destruir = inject(DestroyRef);

  constructor() {
    this.chamadas.chamada$.pipe(takeUntilDestroyed()).subscribe((pet) => console.log(pet));
  }

  protected ouvir() {
    this.chamadas.chamada$
      .pipe(takeUntilDestroyed(this.destruir))
      .subscribe((pet) => console.log('de novo', pet));
  }
}
```

No construtor, ele acha o dono sozinho. Num método, entregue o `DestroyRef`, porque ali o [contexto de injeção](/conceitos/contexto-de-injecao-no-angular) já fechou.

> [!nao] `takeUntilDestroyed` no meio da linha
>
> Ponha-o **por último**. Se vier antes de um `switchMap`, o fluxo de dentro continua aberto.

## Preciso cancelar tudo?

| Fluxo | Precisa? |
| --- | --- |
| `interval`, `fromEvent`, Subject de um serviço | Sim, sempre |
| [HttpClient](/conceitos/httpclient-no-angular) | Termina sozinho. Cancele se a resposta tardia atrapalhar |
| `of`, `from` com uma lista | Não, já terminaram |
| `output()` de um filho | Não, o Angular cuida |

## Código antigo

Em projetos mais velhos, você verá um `Subject` chamado `destroy$`, um `takeUntil(this.destroy$)` e um `ngOnDestroy` que chama `next()`. O `takeUntilDestroyed` faz exatamente isso, em uma linha.

> [!atencao] A pergunta que resolve
>
> Olhou um `subscribe`? Pergunte: “quem fecha?”. Se a resposta não estiver na mesma linha, provavelmente ninguém.
