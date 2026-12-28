> [!definicao]
>
> O **SignalStore** é uma peça do NgRx que monta um serviço de estado a partir de **blocos**: um guarda, outro calcula, outro age. O resultado é um serviço como os seus, com menos linhas e a mesma forma em todo o projeto.

> [!analogia] A despensa etiquetada
>
> Na despensa bem arrumada, há uma prateleira do que **se guarda**, uma lista do que **está acabando** e um caderno do que **se pode fazer**. Qualquer pessoa da casa acha o que precisa, porque toda despensa da família segue o **mesmo desenho**.

```animacao
despensa-etiquetada-angular
```

## Instalar

```bash
ng add @ngrx/signals
```

A versão acompanha a do Angular: Angular 22 usa NgRx 22.

## Montar

```ts carrinho-store.ts
import { computed } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';

interface Item {
  nome: string;
  preco: number;
}

export const CarrinhoStore = signalStore(
  { providedIn: 'root' },
  withState({ itens: [] as Item[], cupom: '' }),
  withComputed(({ itens, cupom }) => ({
    total: computed(() => {
      const soma = itens().reduce((s, i) => s + i.preco, 0);
      return cupom() === 'PIPOCA' ? soma * 0.9 : soma;
    }),
  })),
  withMethods((store) => ({
    adicionar(item: Item) {
      patchState(store, ({ itens }) => ({ itens: [...itens, item] }));
    },
    usarCupom(cupom: string) {
      patchState(store, { cupom });
    },
  })),
);
```

| Bloco | Faz |
| --- | --- |
| `withState` | Declara o que se guarda. Cada campo vira um **signal** |
| `withComputed` | O que se calcula, a partir dos signals anteriores |
| `withMethods` | As ações, com acesso a tudo que veio antes |
| `withHooks` | `onInit` e `onDestroy`: o que fazer ao nascer e ao morrer |
| `withProps` | Peças que não são estado, como um serviço injetado |

A ordem importa: cada bloco enxerga **o que está acima dele**.

O **`patchState`** aceita um pedaço do estado novo, ou uma função que recebe o estado atual. O que você não citar fica como estava.

## Usar

```ts resumo.ts
import { Component, inject } from '@angular/core';
import { CarrinhoStore } from './carrinho-store';

@Component({
  selector: 'app-resumo',
  template: `
    <p>{{ store.itens().length }} itens, R$ {{ store.total() }}</p>
    <button (click)="store.adicionar({ nome: 'Ração', preco: 100 })">Ração</button>
    <button (click)="store.usarCupom('PIPOCA')">Usar cupom</button>
  `,
})
export class Resumo {
  protected readonly store = inject(CarrinhoStore);
}
```

Para o componente, é um serviço comum. Ele nem precisa saber que há uma biblioteca.

> [!nao] `patchState(store, …)` num componente
>
> Não compila. De fora, o estado é **protegido**. Existe `{ protectedState: false }` para abrir, mas aí qualquer tela muda qualquer coisa, e você perde o motivo de usar.

> [!nao] Alterar por dentro
>
> `store.itens().push(novo)` muda a lista e **não avisa ninguém**: a tela fica parada, sem erro. É a [mesma regra dos signals](/conceitos/signals-com-objetos-e-listas): entregue uma lista nova.

## Um por tela

Sem o `{ providedIn: 'root' }`, o store não nasce sozinho. Liste-o em `providers` do componente, e cada tela terá o seu, que morre com ela. É a [mesma hierarquia](/conceitos/hierarquia-de-injetores-no-angular) de sempre.

## Conversar com o servidor

Um método pode ser `async` e chamar `patchState` antes e depois. Para fluxos que precisam de espera e cancelamento, há o **`rxMethod`**, do `@ngrx/signals/rxjs-interop`: ele aceita um valor, um signal ou um Observable, e roda operadores do [RxJS](/conceitos/operadores-do-rxjs). Você o verá no [próximo artigo](/conceitos/entidades-e-features-no-signal-store).

## Vale a pena?

> [!sim] Três ou mais serviços com a mesma cara
>
> O formato igual poupa discussão, e as partes repetidas viram [features](/conceitos/entidades-e-features-no-signal-store).

> [!nao] Um carrinho e uma sessão
>
> Um [serviço com signals](/conceitos/estado-no-angular) tem as mesmas linhas e nenhuma dependência.

> [!atencao] Conhece Pinia ou Zustand?
>
> A ideia é irmã da [Pinia](/conceitos/pinia), do Vue, e do [Zustand](/conceitos/zustand), do React: um store pequeno por assunto, sem cerimônia.
