> [!definicao]
>
> O **contexto de injeção** é o **momento** em que o Angular está montando algo e sabe quem está pedindo. Só nesse momento o `inject()` funciona. Fora dele, vem o erro **`NG0203`**.

> [!analogia] O balcão com horário
>
> O cartório atende das 9h às 17h. Dentro do horário, você pede qualquer documento. Às 20h, a porta está fechada, e bater não adianta. A solução não é arrombar: é **buscar o documento de dia** e usá-lo à noite.

```animacao
balcao-com-horario-angular
```

## Quando está aberto

| Momento | Funciona? |
| --- | --- |
| Campo da classe: `readonly x = inject(X)` | Sim |
| Construtor | Sim |
| Função de `useFactory` ou `factory` de um token | Sim |
| [Guards](/conceitos/guards-no-angular), [resolvers](/conceitos/resolvers-no-angular) e [interceptadores](/conceitos/interceptadores-no-angular) | Sim |
| `ngOnInit`, `(click)`, `setTimeout` | Não |
| Depois de um `await` | Não |

## O erro e o conserto

```ts exportar.ts
import { Component, inject } from '@angular/core';
import { Relatorio } from './relatorio';

@Component({
  selector: 'app-exportar',
  template: `
    <button (click)="errado()">Errado</button>
    <button (click)="certo()">Certo</button>
  `,
})
export class Exportar {
  private readonly relatorio = inject(Relatorio);
  resultado = '';

  errado() {
    this.resultado = inject(Relatorio).gerar();
  }

  certo() {
    this.resultado = this.relatorio.gerar();
  }
}
```

```ts relatorio.ts
import { Service } from '@angular/core';

@Service()
export class Relatorio {
  gerar() {
    return '12 consultas';
  }
}
```

O começo da mensagem do primeiro botão:

```text Console
NG0203: The `_Relatorio` token injection failed. `inject()` function must be called from an injection context
```

A regra que resolve quase tudo: **peça num campo, use onde quiser**.

## Funções reaproveitáveis

Como o contexto vale também para funções chamadas de dentro dele, você pode montar peças prontas, parecidas com os [composables](/conceitos/composables) do Vue:

```ts ao-vivo.ts
import { DestroyRef, Signal, assertInInjectionContext, inject, signal } from '@angular/core';

export function largura(): Signal<number> {
  assertInInjectionContext(largura);
  const valor = signal(window.innerWidth);
  const medir = () => valor.set(window.innerWidth);
  window.addEventListener('resize', medir);
  inject(DestroyRef).onDestroy(() => window.removeEventListener('resize', medir));
  return valor.asReadonly();
}
```

```ts tela.ts
import { Component } from '@angular/core';
import { largura } from './ao-vivo';

@Component({ selector: 'app-tela', template: `<p>{{ largura() }} px</p>` })
export class Tela {
  protected readonly largura = largura();
}
```

O **`DestroyRef`** avisa quando o dono morre, e a função limpa o que abriu. O `assertInInjectionContext` faz o erro citar o nome **da sua** função.

## Abrir o balcão fora de hora

Se você tem um injetor na mão, `runInInjectionContext(injetor, () => { … })` abre o contexto por um instante. Serve para bibliotecas e casos raros. No dia a dia, o campo da classe basta.

## Buscar um serviço só quando precisar

Um exportador de planilhas pode arrastar uma biblioteca enorme, e quase ninguém clica nele. O **`injectAsync`**, da versão 22, deixa esse código **fora** do primeiro carregamento:

```ts tela-de-relatorio.ts
import { Component, injectAsync, onIdle, signal } from '@angular/core';

@Component({ selector: 'app-tela-de-relatorio', template: `<button (click)="exportar()">{{ texto() }}</button>` })
export class TelaDeRelatorio {
  private readonly relatorio = injectAsync(
    () => import('./relatorio').then((m) => m.Relatorio),
    { prefetch: onIdle },
  );
  protected readonly texto = signal('Exportar');

  protected async exportar() {
    const relatorio = await this.relatorio();
    this.texto.set(relatorio.gerar());
  }
}
```

A chamada fica no campo, com o balcão aberto. O arquivo só viaja no primeiro `await`, ou antes, se o navegador ficar ocioso, por causa do `prefetch`. O serviço precisa ser `@Service()` ou `providedIn: 'root'`.

> [!atencao] O mesmo horário vale para outros
>
> `effect()`, `toSignal()`, `takeUntilDestroyed()` e `resource()` também contam com esse contexto. Se um deles reclamar com `NG0203`, a causa é a mesma.
