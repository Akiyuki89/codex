> [!definicao]
>
> Um **resolver** é uma função que o roteador executa **antes** de abrir a tela. Ele busca os dados, e o componente já nasce com tudo na mão, sem “carregando”.

> [!analogia] A mesa posta
>
> No restaurante com reserva, você só é chamado quando a mesa **já está posta**. Sentou, está tudo ali. O preço é esperar na porta. Se a cozinha atrasar, você fica em pé olhando para o cardápio.

```animacao
mesa-posta-angular
```

## Buscar o pet pela rota

```ts pet-resolver.ts
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { catchError, of, throwError } from 'rxjs';

export interface Pet {
  id: number;
  nome: string;
}

export const petResolver: ResolveFn<Pet> = (rota) => {
  const router = inject(Router);
  return inject(HttpClient)
    .get<Pet>(`/api/pets/${rota.paramMap.get('id')}`)
    .pipe(
      catchError((erro: HttpErrorResponse) =>
        erro.status === 404
          ? of(new RedirectCommand(router.parseUrl('/nao-achamos')))
          : throwError(() => erro),
      ),
    );
};
```

```ts app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { Ficha } from './ficha';
import { NaoAchamos } from './nao-achamos';
import { petResolver } from './pet-resolver';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(
      [
        { path: 'pets/:id', component: Ficha, resolve: { pet: petResolver } },
        { path: 'nao-achamos', component: NaoAchamos },
      ],
      withComponentInputBinding(),
    ),
  ],
};
```

```ts ficha.ts
import { Component, input } from '@angular/core';
import { Pet } from './pet-resolver';

@Component({ selector: 'app-ficha', template: `<h1>{{ pet().nome }}</h1>` })
export class Ficha {
  readonly pet = input.required<Pet>();
}
```

O nome em `resolve: { pet: … }` é o nome da entrada. O componente não tem `@if` de carregamento: quando ele nasce, o pet já existe.

O **`RedirectCommand`** troca o destino. Um pet que não existe leva a uma tela amigável, em vez de um erro.

## O que a pessoa vê enquanto espera

A tela **antiga**, parada. Se a busca leva dois segundos, parece que o clique não funcionou. Mostre um sinal global, com `router.currentNavigation()`, no `App`.

## Se falhar

Um erro sem tratamento **cancela a navegação**, e a pessoa fica onde estava, sem explicação. O `withNavigationErrorHandler` pega todos num lugar só:

```ts com-tratamento.ts
import { inject } from '@angular/core';
import { RedirectCommand, Router, provideRouter, withNavigationErrorHandler } from '@angular/router';
import { routes } from './rotas';

export const roteador = provideRouter(
  routes,
  withNavigationErrorHandler(
    () => new RedirectCommand(inject(Router).parseUrl('/nao-achamos'), { skipLocationChange: true }),
  ),
);
```

O `skipLocationChange` mantém o endereço que a pessoa pediu. Assim, recarregar tenta de novo.

## Resolver ou httpResource na tela?

| | Resolver | [httpResource](/conceitos/http-resource-no-angular) |
| --- | --- | --- |
| Quando a tela abre | Depois dos dados | Na hora |
| Enquanto espera | Tela antiga | Esqueleto da nova |
| Mudou um filtro | Navega de novo | Busca sozinho |
| Pet não existe | Redireciona antes de abrir | Mostra o aviso na própria tela |

> [!sim] Resolver
>
> A tela não faz sentido sem o dado, e ele é rápido.

> [!nao] Resolver em tudo
>
> Os resolvers de mãe e filha rodam **um depois do outro**. As esperas se somam.

## O que vem por aí

A versão 22.2 trouxe os **recursos de rota**: a rota ganha um campo `resources`, que devolve [resources](/conceitos/resource-no-angular). Eles rodam em paralelo e podem abrir a tela sem esperar. É preciso ligar com `withRouterResources()`. Está em **prévia para desenvolvedores**: experimente, mas não apoie o projeto nisso ainda.

> [!atencao] Quando ele roda de novo
>
> Por padrão, só quando os parâmetros do **caminho** mudam. Se o resolver lê um filtro depois do `?`, ponha na rota `runGuardsAndResolvers: 'paramsOrQueryParamsChange'`.
