> [!definicao]
>
> Animar algo que **muda** é CSS puro. O difícil é animar algo que **sai**: quando o elemento some do HTML, não sobra nada para animar. O **`animate.leave`** resolve isso: o Angular **espera** a animação terminar antes de remover.

> [!analogia] Chegada e despedida
>
> Quem chega à festa é recebido na porta. Quem sai dá um aceno e **só então** vai embora. Sem o aceno, a pessoa some no meio da conversa, e todo mundo fica procurando. O `animate.leave` é o tempo do aceno.

```animacao
chegada-e-despedida-angular
```

## Um aviso que entra e sai

```ts aviso.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-aviso',
  template: `
    <button (click)="aberto.set(!aberto())">{{ aberto() ? 'Fechar' : 'Avisar' }}</button>
    @if (aberto()) {
      <p role="status" animate.enter="chegando" animate.leave="saindo">Consulta marcada.</p>
    }
  `,
  styles: `
    .chegando {
      animation: aparecer 200ms ease-out;
    }
    .saindo {
      animation: aparecer 150ms ease-in reverse;
    }
    @keyframes aparecer {
      from {
        opacity: 0;
        translate: 0 -8px;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .chegando,
      .saindo {
        animation: none;
      }
    }
  `,
})
export class Aviso {
  protected readonly aberto = signal(false);
}
```

O Angular não anima nada. Ele só cuida do **tempo**:

**Na saída**

```fluxo
O signal vira `false`
O elemento ganha a classe `saindo`
O navegador roda a animação do CSS
Ela termina, e o Angular tira o elemento do HTML
```

As classes ficam só **durante** a animação. Não ponha nelas o estilo permanente.

## Respeitar quem não quer movimento

O bloco `prefers-reduced-motion` desliga tudo para quem pediu isso no sistema. Para algumas pessoas, movimento na tela dá **enjoo**. Sem animação nenhuma, o Angular remove na hora.

## Escolher a classe na hora

Com colchetes, a classe vem de um signal:

```ts carrossel.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-carrossel',
  template: `
    @for (foto of [atual()]; track foto) {
      <p [animate.enter]="lado()">Foto {{ foto }}</p>
    }
    <button (click)="ir(-1)">Anterior</button>
    <button (click)="ir(1)">Próxima</button>
  `,
  styleUrl: './carrossel.css',
})
export class Carrossel {
  protected readonly atual = signal(1);
  protected readonly lado = signal('da-direita');

  protected ir(passo: number) {
    this.lado.set(passo > 0 ? 'da-direita' : 'da-esquerda');
    this.atual.update((n) => n + passo);
  }
}
```

```css carrossel.css
.da-direita {
  animation: deslizar 200ms;
}
.da-esquerda {
  animation: deslizar 200ms reverse;
}
@keyframes deslizar {
  from {
    translate: 100% 0;
  }
}
```

## Com uma biblioteca

Entre parênteses, os dois viram **eventos**, e você anima com o que quiser. No `(animate.leave)`, chame `$event.animationComplete()` no fim. Esqueceu? O Angular desiste e remove depois de 4 segundos.

## O limite do componente

> [!nao] Pôr `animate.leave` dentro do filho e remover o pai
>
> A animação **não roda**. Ela só vale para elementos do mesmo template. Ponha na etiqueta do filho, no template de quem remove, ou no `host` do filho.

## O pacote antigo

Projetos existentes usam `trigger`, `state` e `transition`, do `@angular/animations`, com `provideAnimations()`. Está **obsoleto desde a 20.2**, e a documentação ensina a trocar cada caso por CSS. Não misture os dois no mesmo componente.

> [!atencao] Trocar de tela é outra ferramenta
>
> Para animar a **navegação**, use as [transições de rota](/conceitos/titulos-e-transicoes-no-angular). O `animate.enter` cuida de peças dentro da tela.
