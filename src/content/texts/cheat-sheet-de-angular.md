> [!definicao]
>
> Uma página para **consultar**, e não para aprender. Vale para o Angular 22. RxJS, rotas, HTTP e formulários estão na [segunda cola](/conceitos/cheat-sheet-de-rxjs-rotas-e-formularios-no-angular).

## Comandos

```bash
npx @angular/cli@latest new clinica   # criar o projeto
ng serve                              # desenvolver
ng generate component agenda/lista    # criar uma peça
ng test                               # testes
ng build                              # gerar a dist
ng add @angular/material              # instalar e configurar um pacote
ng update                             # ver o que atualizar
ng cache clean                        # quando nada faz sentido
```

O `generate` também aceita `service`, `directive`, `pipe`, `guard`, `interceptor`, `resolver`, `library`, `environments` e `web-worker`.

## Um componente inteiro

```ts seletor.ts
import { Component, ElementRef, afterNextRender, computed, effect, inject, input, model, output, signal, viewChild } from '@angular/core';
import { Avisos } from './avisos';

@Component({
  selector: 'app-seletor',
  template: `
    <h2><ng-content select="[titulo]">{{ nome() }}</ng-content></h2>
    <input #campo [value]="cor()" (input)="cor.set(campo.value)" aria-label="Cor" />
    <button type="button" [disabled]="cheio()" (click)="mais()">Mais</button>
    <button type="button" (click)="comprar.emit(quantidade())">Comprar {{ quantidade() }}</button>
  `,
  styles: `
    :host {
      display: grid;
    }
  `,
  host: { '[class.cheio]': 'cheio()', '(keydown.escape)': 'quantidade.set(1)' },
})
export class Seletor {
  private readonly avisos = inject(Avisos);
  readonly nome = input.required<string>();
  readonly maximo = input(10);
  readonly cor = model('verde');
  readonly comprar = output<number>();

  protected readonly quantidade = signal(1);
  protected readonly cheio = computed(() => this.quantidade() >= this.maximo());
  private readonly campo = viewChild.required<ElementRef<HTMLInputElement>>('campo');

  constructor() {
    effect(() => this.avisos.registrar(`quantidade: ${this.quantidade()}`));
    afterNextRender(() => this.campo().nativeElement.focus());
  }

  protected mais() {
    this.quantidade.update((n) => n + 1);
  }
}
```

```ts avisos.ts
import { Service, signal } from '@angular/core';

@Service()
export class Avisos {
  readonly historico = signal<string[]>([]);

  registrar(texto: string) {
    this.historico.update((h) => [...h, texto]);
  }
}
```

```ts uso.ts
import { Component, signal } from '@angular/core';
import { Seletor } from './seletor';

@Component({
  selector: 'app-uso',
  imports: [Seletor],
  template: `
    <app-seletor nome="Coleira" [maximo]="3" [(cor)]="cor" (comprar)="pedido.set($event)">
      <span titulo>Coleira {{ cor() }}</span>
    </app-seletor>
    <p>Pedido: {{ pedido() }}</p>
  `,
})
export class Uso {
  protected readonly cor = signal('azul');
  protected readonly pedido = signal(0);
}
```

## Template

| Escreva | Para |
| --- | --- |
| `{{ nome() }}` | [Mostrar](/conceitos/interpolacao-no-angular) |
| `[disabled]="x()"` | Ligar uma [propriedade](/conceitos/propriedades-no-template-do-angular) |
| `[attr.data-id]="x()"` | Ligar um atributo sem propriedade |
| `[class.ativo]="x()"`, `[style.width.px]="n()"` | [Classe e estilo](/conceitos/classes-e-estilos-no-angular) |
| `(click)="salvar()"`, `(keydown.enter)` | [Evento](/conceitos/eventos-no-angular) |
| `[(valor)]="sinal"` | [Ida e volta](/conceitos/model-no-angular), sem os parênteses do signal |
| `#campo` | Dar [nome](/conceitos/variaveis-no-template-do-angular) a um elemento |
| `{{ preco() \| currency: 'BRL' }}` | [Pipe](/conceitos/pipes-no-angular) |

```html
@let total = itens().length;

@if (usuario(); as u) {
  <p>{{ u.nome }}</p>
} @else {
  <p>Visitante</p>
}

@for (item of itens(); track item.id) {
  <li>{{ $index + 1 }} de {{ $count }}: {{ item.nome }}</li>
} @empty {
  <li>Nada aqui.</li>
}

@switch (estado()) {
  @case ('pronto') { <p>Pronto</p> }
  @default { <p>Aguarde</p> }
}

@defer (on viewport) {
  <app-grafico />
} @placeholder {
  <p>Gráfico</p>
}
```

## Signals

| Peça | Quando |
| --- | --- |
| [`signal(0)`](/conceitos/signals-no-angular), `.set()`, `.update()` | Dado que muda |
| [`computed(() => …)`](/conceitos/computed-no-angular) | Valor calculado de outros |
| [`linkedSignal(() => …)`](/conceitos/linked-signal) | Calculado, mas que a pessoa pode trocar |
| [`effect(() => …)`](/conceitos/effect-no-angular) | Avisar o mundo de fora: gravar, desenhar |
| [`resource`](/conceitos/resource-no-angular), [`httpResource`](/conceitos/http-resource-no-angular) | Dado que vem de longe |
| [`untracked(() => …)`](/conceitos/untracked-e-igualdade-no-angular) | Ler sem depender |

> [!nao] Alterar por dentro
>
> `lista().push(x)` não avisa ninguém. Use `lista.update((l) => [...l, x])`.

## Serviços

| Escreva | Para |
| --- | --- |
| [`@Service()`](/conceitos/servicos-no-angular) | Um para a aplicação inteira |
| `inject(Pets)` | Pedir, no campo da classe |
| `providers: [Pets]` no componente | Um para cada componente |
| [`new InjectionToken<string>('API')`](/conceitos/tokens-de-injecao-no-angular) | Entregar um valor |
| `inject(X, { optional: true })` | Pode não existir |

## Ciclo de vida

| Gancho | Use para |
| --- | --- |
| `constructor` e campos | Quase tudo. As [entradas](/conceitos/input-no-angular) ainda não chegaram |
| `ngOnInit` | Ler uma entrada uma vez |
| `afterNextRender` | Tocar no HTML. Só roda no navegador |
| `inject(DestroyRef).onDestroy` | Desligar o que ligou |

## Qual é o nome?

| Procuro | Artigo |
| --- | --- |
| Peça que muda de lugar | [Componentes dinâmicos](/conceitos/componentes-dinamicos-no-angular) |
| HTML vindo do pai | [Projeção de conteúdo](/conceitos/projecao-de-conteudo-no-angular) |
| Comportamento sem tela | [Diretivas](/conceitos/diretivas-no-angular) |
| Página já montada no servidor | [SSR](/conceitos/ssr-no-angular) |
| `*ngIf`, `@Input`, NgModule | [Sintaxe antiga](/conceitos/sintaxe-antiga-do-angular) |

> [!atencao] A tela não mudou?
>
> Três perguntas: é um signal? Leu com parênteses? Entregou um valor **novo**?
