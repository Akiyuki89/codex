> [!definicao]
>
> O **ciclo de vida** é a história de um componente: ele **nasce**, recebe as entradas, é **desenhado**, atualizado e **destruído**. O Angular oferece **ganchos** (*hooks*) para você agir em cada momento.

> [!analogia] A festa de aniversário
>
> Você reserva o salão, recebe a **lista de convidados**, arruma as mesas, e só então a festa acontece. No fim, apaga a luz e **desliga o som**. Quem esquece essa parte recebe a conta de energia. Cada tarefa tem a sua hora: não dá para cortar o bolo antes de ele chegar.

```animacao
festa-de-aniversario-angular
```

## Os momentos que importam

| Momento | Onde escrever | O que já existe |
| --- | --- | --- |
| Nascimento | `constructor` e campos da classe | Serviços injetados |
| Entradas prontas | `ngOnInit()` | O valor das entradas |
| Página pronta | `afterNextRender()` | O HTML na tela |
| Saída | `DestroyRef` ou `ngOnDestroy()` | Tudo, pela última vez |

```ts sinais-vitais.ts
import { afterNextRender, Component, DestroyRef, inject, input, OnInit, signal } from '@angular/core';

@Component({
  selector: 'app-sinais-vitais',
  template: `<p>{{ pet() }}: {{ medidas() }} medidas</p>`,
})
export class SinaisVitais implements OnInit {
  readonly pet = input.required<string>();
  protected readonly medidas = signal(0);

  constructor() {
    console.log('1. construtor');
    const cronometro = setInterval(() => this.medidas.update((m) => m + 1), 1000);
    inject(DestroyRef).onDestroy(() => {
      clearInterval(cronometro);
      console.log('4. saiu da tela');
    });
    afterNextRender(() => console.log('3. na tela'));
  }

  ngOnInit() {
    console.log('2. entrada:', this.pet());
  }
}
```

```text Console
1. construtor
2. entrada: Pipoca
3. na tela
4. saiu da tela
```

Ler `this.pet()` no construtor nem passa na montagem: a entrada obrigatória só chega depois.

## Limpar é o mais importante

Um componente sai da tela quando um [@if](/conceitos/if-no-angular) o remove ou quando a pessoa muda de [página](/conceitos/rotas-no-angular). O que ele deixou ligado **continua**: cronômetros, conexões, escutas na janela.

O **`DestroyRef`** permite escrever o “desligar” **ao lado** do “ligar”, como no exemplo. O `ngOnDestroy()` faz o mesmo num método separado.

Não precisam de limpeza: eventos do template, `effect`, `computed`, `resource` e o pipe `async`. O Angular já cuida deles.

## Menos ganchos do que antes

Os tutoriais antigos ensinam oito ganchos. Com signals, quase tudo se resolve sem eles:

| Antes | Hoje |
| --- | --- |
| `ngOnChanges` para recalcular quando a entrada muda | [computed](/conceitos/computed-no-angular) |
| `ngOnChanges` para buscar quando a entrada muda | [resource](/conceitos/resource-no-angular) |
| `ngAfterViewInit` para ler um filho | [viewChild](/conceitos/consultas-no-angular) e `afterNextRender` |
| `ngDoCheck`, `ngAfterViewChecked` | Evite: rodam a cada conferência |

O `ngOnInit` continua útil para uma ação única que depende das entradas.

## Depois do desenho

- **`afterNextRender`**: uma vez, na próxima vez que a tela ficar pronta. Bom para focar um campo ou ligar uma biblioteca.
- **`afterEveryRender`**: toda vez. Raro, porque roda muito.
- **`afterRenderEffect`**: quando um signal lido muda, com a tela já atualizada.

Os três **não rodam no servidor**, e por isso são o lugar seguro para `window`, `document` e `localStorage` em quem usa [SSR](/conceitos/ssr-no-angular).

> [!sim] Construtor enxuto
>
> Injetar serviços, criar effects e registrar a limpeza.

> [!nao] Lógica comprida no ngOnInit
>
> Crie métodos com nome, como `carregarExames()`, e chame-os de lá. “Quando” e “o quê” ficam separados.

> [!atencao] Trocar a entrada não recria o componente
>
> Se a tela passa de Pipoca para Mingau no mesmo lugar, o componente é **o mesmo**: o `ngOnInit` não roda de novo. É a causa clássica de ver os dados do animal anterior. Derive da entrada com `computed` ou `resource`, e isso não acontece.
