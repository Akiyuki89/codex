> [!definicao]
>
> O Angular mudou de sotaque a partir da versão 17. As formas antigas ainda rodam, algumas já marcadas como **obsoletas**. Este é o dicionário para **ler** o código que você vai herdar, e os comandos para traduzi-lo.

> [!analogia] As gírias dos avós
>
> O avô fala que o filme é “supimpa”. Você entende, responde e não corrige ninguém. Mas, no **seu** texto, não escreve assim. E quem vai morar na casa dele aprende as gírias depressa.

```animacao
girias-dos-avos-angular
```

## O dicionário

| Você encontra | Hoje se escreve | O conversor |
| --- | --- | --- |
| `*ngIf`, `*ngFor`, `*ngSwitch` | [`@if`](/conceitos/if-no-angular), `@for`, `@switch` | `control-flow` |
| `trackBy: porNome` | `track pet.nome` | Junto com o anterior |
| `[ngClass]="{ urgente: x }"` | `[class.urgente]="x"` | `ngclass-to-class` |
| `[ngStyle]` | `[style.width.px]` | `ngstyle-to-style` |
| `@Input()` | [`input()`](/conceitos/input-no-angular) | `signal-input-migration` |
| `@Output()` com `EventEmitter` | [`output()`](/conceitos/output-no-angular) | `output-migration` |
| `@ViewChild`, `@ContentChildren` | [`viewChild()`](/conceitos/consultas-no-angular), `contentChildren()` | `signal-queries-migration` |
| `constructor(private pets: Pets)` | `inject(Pets)` | `inject` |
| `@Injectable({ providedIn: 'root' })` | [`@Service()`](/conceitos/servicos-no-angular) | `service` |
| `@HostBinding`, `@HostListener` | `host: { … }` | À mão |
| `ngOnChanges` | `computed`, `linkedSignal` | À mão |
| `lista.component.ts` | `lista.ts` | À mão, e opcional |

Todos se rodam assim, com o nome no fim. O `signals` junta os três de entradas, saídas e consultas:

```bash
ng generate @angular/core:control-flow
```


## Antes

```ts lista-de-pets.component.ts
import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Injectable, Input, Output } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class PetsService {
  excluir(nome: string) {}
}

@Component({
  selector: 'app-lista-de-pets',
  imports: [CommonModule],
  template: `
    <p *ngIf="pets.length; else vazio">{{ pets.length }} pets</p>
    <ng-template #vazio><p>Nenhum pet.</p></ng-template>
    <li *ngFor="let pet of pets" [ngClass]="{ urgente: pet.urgente }">
      {{ pet.nome }}
      <button (click)="excluir(pet.nome)">Excluir</button>
    </li>
  `,
})
export class ListaDePetsComponent {
  @Input() pets: { nome: string; urgente: boolean }[] = [];
  @Output() excluiu = new EventEmitter<string>();

  constructor(private servico: PetsService) {}

  excluir(nome: string) {
    this.servico.excluir(nome);
    this.excluiu.emit(nome);
  }
}
```

## Depois

```ts lista-de-pets.ts
import { Component, inject, input, output } from '@angular/core';
import { PetsService } from './lista-de-pets.component';

@Component({
  selector: 'app-lista-de-pets',
  template: `
    @if (pets().length) {
      <p>{{ pets().length }} pets</p>
    } @else {
      <p>Nenhum pet.</p>
    }
    @for (pet of pets(); track pet.nome) {
      <li [class.urgente]="pet.urgente">
        {{ pet.nome }}
        <button (click)="excluir(pet.nome)">Excluir</button>
      </li>
    }
  `,
})
export class ListaDePets {
  private readonly servico = inject(PetsService);
  readonly pets = input<{ nome: string; urgente: boolean }[]>([]);
  readonly excluiu = output<string>();

  protected excluir(nome: string) {
    this.servico.excluir(nome);
    this.excluiu.emit(nome);
  }
}
```

## O conversor é prudente

Ao rodar num componente parecido com esse, o `signal-input-migration` **pulou** a entrada. Com `--insert-todos`, ele deixa o motivo no código:

```text Comentário deixado pelo conversor
TODO: Skipped for migration because:
 This input is used in a control flow expression (e.g. `@if` or `*ngIf`)
 and migrating would break narrowing currently.
```

Ele teme um caso: dentro de um `@if`, o TypeScript sabe que `pet` existe, e perde essa certeza com `pet()`. Aqui não havia risco, e o `--best-effort-mode` converteu. Leia o motivo, decida e **confira o resultado**.

> [!nao] Converter tudo num commit só
>
> Ninguém revisa duzentos arquivos. Uma migração por commit, uma pasta por vez, com `--path=src/app/agenda`.

## O que não tem conversor

> [!nao] `BehaviorSubject` em toda parte
>
> Funciona, e pode ficar. Troque por [signal](/conceitos/estado-no-angular) quando mexer no arquivo, ou faça a ponte com [`toSignal`](/conceitos/rxjs-com-signals-no-angular).

> [!nao] `ngOnInit` com cinco `subscribe`
>
> É caso a caso. Muitos viram um [`httpResource`](/conceitos/http-resource-no-angular).

> [!atencao] Código novo, jeito novo
>
> Num projeto antigo, combine com o time: arquivo novo nasce no estilo atual, e o velho é convertido quando alguém for mexer nele por outro motivo.
