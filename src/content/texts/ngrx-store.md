> [!definicao]
>
> O **NgRx Store** segue o padrão Redux: a tela **anuncia um acontecimento** (*action*), uma função pura (*reducer*) calcula o **próximo estado**, e os seletores leem partes dele. Tudo num lugar só, com **histórico**.

> [!analogia] O livro-caixa
>
> O contador não apaga o saldo e escreve outro. Ele anota **cada lançamento**: “entrou 80, consulta da Pipoca”. O saldo é a soma dos lançamentos. Deu diferença? Volta-se página por página até achar. O reducer é a soma; as actions são os lançamentos.

```animacao
livro-caixa-angular
```

## Os acontecimentos

```bash
ng add @ngrx/store @ngrx/effects @ngrx/store-devtools
```

```ts agenda.actions.ts
import { createActionGroup, emptyProps, props } from '@ngrx/store';

export type Consulta = { id: number; pet: string };

export const AgendaActions = createActionGroup({
  source: 'Agenda',
  events: {
    'Tela aberta': emptyProps(),
    'Consultas recebidas': props<{ consultas: Consulta[] }>(),
    'Busca falhou': props<{ erro: string }>(),
  },
});
```

O nome diz **o que aconteceu**: “tela aberta”, e não “carregar agenda”. Cada um vira uma função, como `AgendaActions.telaAberta()`.

## O estado e o reducer

```ts agenda.feature.ts
import { createFeature, createReducer, on } from '@ngrx/store';
import { AgendaActions, Consulta } from './agenda.actions';

const inicial = { consultas: [] as Consulta[], buscando: false, erro: '' };

export const agendaFeature = createFeature({
  name: 'agenda',
  reducer: createReducer(
    inicial,
    on(AgendaActions.telaAberta, (estado) => ({ ...estado, buscando: true, erro: '' })),
    on(AgendaActions.consultasRecebidas, (estado, { consultas }) => ({ ...estado, consultas, buscando: false })),
    on(AgendaActions.buscaFalhou, (estado, { erro }) => ({ ...estado, erro, buscando: false })),
  ),
});
```

O reducer é **puro**: recebe o estado e o acontecimento, e devolve um estado novo. Não chama servidor nem lê o relógio. O `createFeature` já cria um seletor por campo: `selectConsultas`, `selectBuscando`, `selectErro`. Para um valor calculado, há o `createSelector`.

## O servidor fica nos effects

```ts agenda.effects.ts
import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, of } from 'rxjs';
import { AgendaActions, Consulta } from './agenda.actions';

export const buscarAgenda = createEffect(
  (actions = inject(Actions), http = inject(HttpClient)) =>
    actions.pipe(
      ofType(AgendaActions.telaAberta),
      exhaustMap(() =>
        http.get<Consulta[]>('/api/consultas').pipe(
          map((consultas) => AgendaActions.consultasRecebidas({ consultas })),
          catchError(() => of(AgendaActions.buscaFalhou({ erro: 'A agenda não abriu.' }))),
        ),
      ),
    ),
  { functional: true },
);
```

Um *effect* escuta um acontecimento, faz o trabalho e **anuncia outro**. O `catchError` fica dentro do [exhaustMap](/conceitos/switchmap-e-companhia), para um erro não calar o effect.

## Ligar e usar

```ts app.config.ts
import { ApplicationConfig, isDevMode } from '@angular/core';
import { provideEffects } from '@ngrx/effects';
import { provideState, provideStore } from '@ngrx/store';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import * as agendaEffects from './agenda.effects';
import { agendaFeature } from './agenda.feature';

const loja = [provideStore(), provideState(agendaFeature), provideEffects(agendaEffects)];

export const appConfig: ApplicationConfig = {
  providers: [loja, provideStoreDevtools({ logOnly: !isDevMode() })],
};
```

```ts agenda.ts
import { Component, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { AgendaActions } from './agenda.actions';
import { agendaFeature } from './agenda.feature';

@Component({ selector: 'app-agenda', template: `<p>{{ consultas().length }} consultas</p>` })
export class Agenda {
  private readonly store = inject(Store);
  protected readonly consultas = this.store.selectSignal(agendaFeature.selectConsultas);

  constructor() {
    this.store.dispatch(AgendaActions.telaAberta());
  }
}
```

As **ferramentas do Redux**, no navegador, mostram a lista de acontecimentos e deixam voltar no tempo.

## O preço

> [!sim] Um acontecimento, várias reações
>
> “Consulta marcada” muda a agenda, o financeiro e o aviso, cada um no seu arquivo.

> [!nao] Projeto pequeno
>
> São quatro arquivos para uma lista. O [SignalStore](/conceitos/signal-store) faz isso em um.

> [!atencao] O meio do caminho
>
> O SignalStore tem um complemento de eventos, `@ngrx/signals/events`, com `eventGroup`, `on` e `withReducer`: os acontecimentos com nome, sem os quatro arquivos.
