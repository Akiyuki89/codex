> [!definicao]
>
> Uma **consulta** (*query*) entrega à classe uma **referência** a algo que está no HTML: um elemento, um componente filho ou um molde. As principais são **`viewChild`** e **`contentChild`**.

> [!analogia] Chamar na sala de espera
>
> A recepcionista não vai de cadeira em cadeira. Ela chama **pelo nome**: “Pipoca!”. Se estiver ali, levanta. Se tiver saído para tomar ar, **ninguém responde**, e ela precisa estar preparada para isso.

```animacao
nome-na-sala-de-espera-angular
```

## Alcançar um elemento

```ts campo-de-busca.ts
import { afterNextRender, Component, ElementRef, viewChild } from '@angular/core';

@Component({
  selector: 'app-campo-de-busca',
  template: `
    <input #campo type="search" aria-label="Buscar pet" />
    <button type="button" (click)="limpar()">Limpar</button>
  `,
})
export class CampoDeBusca {
  private readonly campo = viewChild.required<ElementRef<HTMLInputElement>>('campo');

  constructor() {
    afterNextRender(() => this.campo().nativeElement.focus());
  }

  protected limpar() {
    this.campo().nativeElement.value = '';
    this.campo().nativeElement.focus();
  }
}
```

- **`'campo'`** é o apelido `#campo` do HTML.
- **`ElementRef`** é o embrulho do Angular. O elemento do navegador está em `.nativeElement`.
- **`afterNextRender`** espera a página estar pronta. No construtor, o campo ainda não existe.

## Alcançar um componente filho

Procurando pela **classe**, você recebe o componente e pode usar o que ele tem de público:

```ts cronometro.ts
import { Component, signal } from '@angular/core';

@Component({ selector: 'app-cronometro', template: `{{ segundos() }}s` })
export class Cronometro {
  readonly segundos = signal(0);

  avancar() {
    this.segundos.update((s) => s + 1);
  }
}
```

```ts cirurgia.ts
import { Component, computed, viewChild, viewChildren } from '@angular/core';
import { Cronometro } from './cronometro';

@Component({
  selector: 'app-cirurgia',
  imports: [Cronometro],
  template: `
    <app-cronometro />
    <app-cronometro />
    <button type="button" (click)="primeiro()?.avancar()">Avançar o primeiro</button>
    <p>Soma: {{ soma() }}</p>
  `,
})
export class Cirurgia {
  protected readonly primeiro = viewChild(Cronometro);
  private readonly todos = viewChildren(Cronometro);
  protected readonly soma = computed(() => this.todos().reduce((t, c) => t + c.segundos(), 0));
}
```

## As quatro

| Função | Procura em | Devolve |
| --- | --- | --- |
| `viewChild` | O próprio template | O primeiro, ou `undefined` |
| `viewChildren` | O próprio template | Uma lista |
| `contentChild` | O que veio **entre as etiquetas** | O primeiro, ou `undefined` |
| `contentChildren` | O que veio entre as etiquetas | Uma lista, só com filhos diretos |

As versões no singular aceitam **`.required`**: a leitura dá erro se não achar, e o tipo fica sem `undefined`. Use quando o elemento está sempre lá.

Nenhuma delas **atravessa** componentes. Você alcança o filho, e nunca o que está dentro do template dele.

## Por que veio undefined

- O elemento está num `@if` que ainda não valeu. O signal se atualiza quando ele aparecer.
- Você leu no construtor, antes do desenho.
- O apelido foi escrito diferente. As consultas não aceitam seletor de CSS.

## Antes de usar

> [!nao] Mandar no filho
>
> Chamar `filho.abrir()`, `filho.fechar()` e `filho.mudarCor()` deixa os dois grudados. Passe um dado por [entrada](/conceitos/input-no-angular): `[aberto]="aberto()"`.

> [!sim] O que não é dado
>
> Dar foco, medir um tamanho, rolar até um ponto, entregar um elemento a uma biblioteca de gráficos.

> [!atencao] Nunca monte HTML por aqui
>
> `nativeElement.innerHTML = texto` passa por cima da [proteção](/conceitos/seguranca-no-angular) do Angular contra código malicioso. Quase sempre há um jeito com o template. Se não houver, use `[innerHTML]`, que limpa o texto antes.
