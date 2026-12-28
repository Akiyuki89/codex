> [!definicao]
>
> Para testar navegação, o **`RouterTestingHarness`** faz o papel do navegador: vai a um endereço, passa pelos [guards](/conceitos/guards-no-angular) e devolve a **tela** que apareceu.

> [!analogia] O simulador de voo
>
> O piloto treina a pane do motor sentado numa cabine que **não sai do chão**. Os botões são os de verdade, a pista é um filme. Dá para errar o pouso cem vezes antes do almoço.

```animacao
simulador-de-voo-angular
```

## As rotas

```ts app.routes.ts
import { Component, Service, inject, input, signal } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';

@Service()
export class Sessao {
  readonly aberta = signal(false);
}

export const logadoGuard: CanActivateFn = (_rota, estado) =>
  inject(Sessao).aberta() ||
  inject(Router).createUrlTree(['/entrar'], { queryParams: { voltar: estado.url } });

@Component({ selector: 'app-ficha', template: `<h1>Ficha {{ id() }}</h1>` })
export class Ficha {
  readonly id = input.required<string>();
}

@Component({ selector: 'app-entrar', template: `<h1>Entrar</h1>` })
export class Entrar {}

export const routes: Routes = [
  { path: 'pets/:id', component: Ficha, canActivate: [logadoGuard] },
  { path: 'entrar', component: Entrar },
];
```

## O teste

```ts app.routes.spec.ts
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Entrar, Ficha, Sessao, routes } from './app.routes';

describe('a ficha do pet', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding())],
    });
  });

  it('abre para quem entrou', async () => {
    TestBed.inject(Sessao).aberta.set(true);
    const visita = await RouterTestingHarness.create();
    await visita.navigateByUrl('/pets/7', Ficha);
    expect(visita.routeNativeElement?.textContent).toBe('Ficha 7');
  });

  it('manda para o login quem não entrou', async () => {
    const visita = await RouterTestingHarness.create();
    await visita.navigateByUrl('/pets/7', Entrar);
    expect(TestBed.inject(Router).url).toBe('/entrar?voltar=%2Fpets%2F7');
  });
});
```

O segundo argumento do `navigateByUrl` diz **qual tela você espera**. Se aparecer outra, o teste falha ali mesmo, com a explicação.

Repare que o teste usa o `routes` de verdade. Ele confere, de uma vez, o caminho, o guard, o parâmetro e a tela.

> [!sim] Testar o destino
>
> “Quem não entrou cai no login, e volta para onde ia.” É a regra que importa.

> [!nao] Chamar `logadoGuard()` à mão com objetos inventados
>
> Você testa a função, mas não descobre que alguém esqueceu de pô-la na rota.

## Telas pesadas no caminho

Se a rota abre um painel com dez buscas, monte rotas de brinquedo só para o teste, com o **mesmo guard**:

```ts guard.spec.ts
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Sessao, logadoGuard } from './app.routes';

@Component({ template: 'dentro' })
class Dentro {}

it('deixa passar quem entrou', async () => {
  TestBed.configureTestingModule({
    providers: [provideRouter([{ path: 'x', component: Dentro, canActivate: [logadoGuard] }])],
  });
  TestBed.inject(Sessao).aberta.set(true);
  const visita = await RouterTestingHarness.create('/x');
  expect(visita.routeNativeElement?.textContent).toBe('dentro');
});
```

## Componente com link

Um componente que só tem `routerLink` não precisa do harness. Basta `provideRouter([])` nos `providers`, para o link saber montar o endereço. Confira o `href` com `getAttribute('href')`.

> [!nao] Um teste que clica no link e confere a tela seguinte, em cada componente
>
> Isso já é ponta a ponta. Deixe para [um teste no navegador](/conceitos/testes-e2e-no-angular), e faça poucos.

> [!atencao] Código antigo
>
> O `RouterTestingModule` está obsoleto. A troca é `provideRouter(routes)`, e há um conversor: `ng generate @angular/core:router-testing-module-migration`.
