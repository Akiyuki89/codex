> [!definicao]
>
> A segunda metade da cola: o que fica **entre** as telas. A sintaxe de componente está na [primeira](/conceitos/cheat-sheet-de-angular).

## Configuração

```ts app.config.ts
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling, withViewTransitions } from '@angular/router';
import { comToken } from './com-token';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withViewTransitions(),
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
    ),
    provideHttpClient(withInterceptors([comToken])),
  ],
};
```

```ts com-token.ts
import { HttpInterceptorFn } from '@angular/common/http';

export const comToken: HttpInterceptorFn = (pedido, seguir) =>
  seguir(pedido.clone({ setHeaders: { 'X-App': 'clinica' } }));
```

## Rotas

```ts app.routes.ts
import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { Sessao } from './sessao';

const logado: CanActivateFn = () => inject(Sessao).aberta() || inject(Router).createUrlTree(['/']);

export const routes: Routes = [
  { path: '', title: 'Início', loadComponent: () => import('./inicio').then((m) => m.Inicio) },
  {
    path: 'pets/:id',
    canActivate: [logado],
    loadComponent: () => import('./ficha').then((m) => m.Ficha),
  },
  { path: '**', redirectTo: '' },
];
```

```ts ficha.ts
import { httpResource } from '@angular/common/http';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-ficha',
  imports: [RouterLink],
  template: `
    @if (pet.hasValue()) {
      <h1>{{ pet.value().nome }}</h1>
    } @else if (pet.error()) {
      <p role="alert">A ficha não abriu.</p>
    }
    <a routerLink="/">Voltar</a>
  `,
})
export class Ficha {
  readonly id = input.required<string>();
  protected readonly pet = httpResource<{ nome: string }>(() => `/api/pets/${this.id()}`);
}
```

```ts sessao.ts
import { Service, signal } from '@angular/core';

@Service()
export class Sessao {
  readonly aberta = signal(false);
}
```

| Preciso de | Use |
| --- | --- |
| Link, e marcar o atual | [`routerLink`](/conceitos/navegacao-no-angular), `routerLinkActive="ativo"` |
| Navegar por código | `inject(Router).navigate(['/pets', id])` |
| `?busca=x` | [`queryParams`](/conceitos/filtros-na-url-com-angular), que também chegam como entrada |
| Tela dentro de tela | [`children`](/conceitos/rotas-aninhadas-no-angular) e um `<router-outlet />` no pai |
| Barrar a entrada ou a saída | [`canActivate`, `canMatch`, `canDeactivate`](/conceitos/guards-no-angular) |
| Dado antes da tela | [`resolve`](/conceitos/resolvers-no-angular) |

## Formulário

```ts inicio.ts
import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormField, FormRoot, email, form, required } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-inicio',
  imports: [FormField, FormRoot],
  template: `
    <form [formRoot]="f">
      <label>E-mail <input type="email" [formField]="f.email" /></label>
      @if (f.email().touched() && f.email().invalid()) {
        <p role="alert">{{ f.email().errors()[0].message }}</p>
      }
      <button [disabled]="f().submitting()">Enviar</button>
    </form>
  `,
})
export class Inicio {
  private readonly http = inject(HttpClient);
  protected readonly dados = signal({ email: '' });
  protected readonly f = form(
    this.dados,
    (campo) => {
      required(campo.email, { message: 'Escreva o e-mail.' });
      email(campo.email, { message: 'Isso não parece um e-mail.' });
    },
    {
      submission: {
        action: async (campos) => {
          await firstValueFrom(this.http.post('/api/contatos', campos().value()));
        },
      },
    },
  );
}
```

| Regra | O que faz |
| --- | --- |
| `required`, `min`, `max`, `minLength`, `maxLength`, `pattern`, `email` | As de sempre |
| [`validate(campo, fn)`](/conceitos/validacao-com-signal-forms) | A sua regra, que pode ler outros campos |
| `disabled`, `hidden`, `readonly` | Ligar e desligar um campo conforme outro |
| [`applyEach`](/conceitos/listas-em-formularios-no-angular) | A mesma regra em cada item de uma lista |

Os [reativos](/conceitos/formularios-reativos-no-angular) e os [por template](/conceitos/formularios-por-template-no-angular) seguem com suporte, e são a maioria nos projetos existentes.

## HTTP

| Preciso de | Use |
| --- | --- |
| Mostrar na tela | [`httpResource(() => url)`](/conceitos/http-resource-no-angular), com `hasValue()`, `error()`, `reload()` |
| Alterar | [`http.post(url, corpo)`](/conceitos/salvar-dados-no-angular), com `firstValueFrom` |
| Filtros no endereço | `{ params: { nome } }` |
| Algo em todo pedido | [Interceptador](/conceitos/interceptadores-no-angular) |

## RxJS

| Preciso de | Use |
| --- | --- |
| Transformar, filtrar, espiar | `map`, `filter`, `tap` |
| Esperar a pessoa parar de digitar | `debounceTime(300)`, `distinctUntilChanged()` |
| Só o pedido mais novo | [`switchMap`](/conceitos/switchmap-e-companhia) |
| Um depois do outro | `concatMap` |
| Todos ao mesmo tempo | `mergeMap` |
| Ignorar cliques repetidos | `exhaustMap` |
| Juntar vários | `forkJoin` (todos no fim), `combineLatest` (a cada mudança) |
| Tratar erro, tentar de novo | `catchError`, `retry({ count: 2, delay: 1000 })` |
| Desligar junto com o componente | [`takeUntilDestroyed()`](/conceitos/inscricoes-no-angular) |
| Ir e voltar dos signals | [`toSignal(x$)`, `toObservable(x)`](/conceitos/rxjs-com-signals-no-angular) |

## Testes

| Preciso de | Use |
| --- | --- |
| [Componente](/conceitos/testar-componentes-no-angular) | `TestBed.createComponent(X, { bindings: [inputBinding('nome', () => 'a')] })` |
| Esperar a tela | `await fixture.whenStable()` |
| [Serviço](/conceitos/testar-servicos-no-angular) | `TestBed.inject(X)` |
| Rodar os `effect` agora | `TestBed.tick()` |
| [HTTP](/conceitos/testar-http-no-angular) | `provideHttpClientTesting()`, `expectOne(url).flush(dados)` |
| [Rota](/conceitos/testar-rotas-no-angular) | `RouterTestingHarness.create('/pets/7')` |

> [!atencao] Em dúvida sobre o que mudou?
>
> Olhe a data do que está lendo. Antes da 17, `*ngIf` e NgModule. Da 17 em diante, `@if` e componentes soltos. Da 21 em diante, sem Zone.js por padrão.
