> [!definicao]
>
> **Detecção de mudanças** (*change detection*) é o trabalho de **conferir** os templates e corrigir na página o que ficou diferente. A arte está em conferir **só o necessário**.

> [!analogia] A ronda e o alarme
>
> Um vigia pode passar em **todas as salas** a cada hora, mesmo que nada tenha acontecido. Ou cada sala pode ter um **alarme**, e ele só vai aonde tocou. O modo antigo, `Eager`, é a ronda. O `OnPush`, padrão de hoje, são os alarmes.

```animacao
ronda-e-alarme-angular
```

## O que toca o alarme

Com `OnPush`, o Angular confere um componente quando:

1. um **signal lido no template** muda;
2. uma [entrada](/conceitos/input-no-angular) recebe um valor novo;
3. um **evento** do próprio template dispara, como um clique;
4. alguém pede, com `markForCheck()`. O [pipe async](/conceitos/inscricoes-no-angular) faz isso por você.

Fora disso, ele **pula** o componente e o que há dentro dele.

## O que passa despercebido

```ts previsao.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-previsao',
  template: `
    <p>Comum: {{ comum }}</p>
    <p>Signal: {{ vigiado() }}</p>
  `,
})
export class Previsao {
  protected comum = 'esperando';
  protected readonly vigiado = signal('esperando');

  carregar(texto: string) {
    this.comum = texto;
    this.vigiado.set(texto);
  }

  somenteComum(texto: string) {
    this.comum = texto;
  }
}
```

Se uma resposta do servidor chamar `somenteComum('sol')`, a tela fica em “esperando”. Se chamar `carregar('sol')`, as **duas** linhas mudam: o signal toca o alarme, e o Angular confere o template inteiro.

É a origem de muita confusão. O dado comum “às vezes funciona”, porque pegou carona no aviso de outro.

> [!sim] Signals para o que muda
>
> A dúvida desaparece. Quem lê é avisado, sempre.

## Só quem precisa

Quando um signal muda, o Angular refaz **apenas os componentes que o leem**. Nem o pai, nem os irmãos:

```ramos
App (pulado)
Cabecalho (pulado)
Agenda (pulada)
Contador, que leu o signal (conferido)
```

Num evento, como um clique, ele confere também os componentes **acima** daquele, até a raiz.

## Eager e OnPush

```ts painel-antigo.ts
import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-painel-antigo',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<p>{{ hora }}</p>`,
})
export class PainelAntigo {
  protected hora = new Date().toLocaleTimeString();
}
```

Até a versão 21, o modo da ronda era o padrão e se chamava `Default`. Ao atualizar, o `ng update` escreve `Eager` nos componentes que dependiam dele, para nada quebrar. Em código novo, não escreva nada: `OnPush` já vale.

## O erro mais famoso

**`NG0100: ExpressionChangedAfterItHasBeenCheckedError`** quer dizer: “conferi este valor, continuei o trabalho, e ele **mudou no meio**”. Durante o desenvolvimento, o Angular confere duas vezes de propósito, para apontar isso.

As causas de sempre:

- um método no template que devolve algo diferente a cada chamada, como `Math.random()`;
- um [gancho](/conceitos/ciclo-de-vida-no-angular) como `ngAfterViewInit` que muda um dado comum que a tela já mostrou.

O conserto costuma ser trocar o dado por um `signal` ou calcular o valor antes, na classe.

> [!nao] setTimeout para calar o erro
>
> Ele some, e a pessoa vê o valor errado piscar antes do certo. O erro estava avisando de um problema de verdade.

> [!atencao] Quando mexer à mão
>
> Se uma biblioteca antiga altera dados por fora, injete o `ChangeDetectorRef` e chame `markForCheck()`. Evite `detectChanges()`, que confere na hora e costuma esconder o defeito em vez de resolvê-lo.
