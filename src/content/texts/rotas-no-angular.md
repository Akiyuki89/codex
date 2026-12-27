> [!definicao]
>
> Uma **rota** liga um **endereço** a um **componente**. O **roteador** do Angular olha a barra do navegador, acha a rota que combina e troca a tela **sem recarregar a página**. Por isso se fala em aplicação de uma página só, ou SPA.

> [!analogia] O guia do shopping
>
> Na entrada há um painel: “farmácia, loja 12; cinema, piso 3”. Você diz aonde quer ir, e ele aponta o lugar. O prédio é um só, e você não sai dele: só muda a **loja à sua frente**. O arquivo de rotas é o painel.

```animacao
guia-do-shopping-angular
```

## As três peças

Um projeto criado pela CLI já vem com o roteador. A lista fica em `app.routes.ts`:

```ts app.routes.ts
import { Routes } from '@angular/router';
import { Agenda } from './agenda';
import { Inicio } from './inicio';
import { NaoEncontrada } from './nao-encontrada';

export const routes: Routes = [
  { path: '', component: Inicio, title: 'Bicho Bom' },
  { path: 'agenda', component: Agenda, title: 'Agenda' },
  { path: 'consultas', redirectTo: 'agenda' },
  { path: '**', component: NaoEncontrada, title: 'Página não encontrada' },
];
```

O `app.config.ts` liga o roteador com essa lista:

```ts app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes)],
};
```

E o `App` marca o **lugar** onde a tela aparece, com `<router-outlet />`:

```ts app.ts
import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <nav>
      <a routerLink="/">Início</a>
      <a routerLink="/agenda">Agenda</a>
    </nav>
    <main>
      <router-outlet />
    </main>
  `,
})
export class App {}
```

O menu fica parado. Só o que está depois do `<router-outlet />` é trocado. Detalhe: o componente entra **ao lado** da etiqueta, e não dentro dela.

> [!nao] Usar `<a href="/agenda">`
>
> Funciona, mas o navegador **recarrega tudo**, e os dados guardados nos serviços se perdem. Dentro do aplicativo, use `routerLink`.

## A ordem importa

O roteador lê a lista de cima para baixo e fica com **a primeira que combinar**.

| Escreva antes | Escreva depois | Por quê |
| --- | --- | --- |
| `pets/novo` | `pets/:id` | Senão “novo” seria tratado como um número de pet |
| Todas as outras | `**` | Os dois asteriscos combinam com qualquer endereço |

O caminho se escreve **sem barra no começo**: `path: 'agenda'`. Com a barra, o Angular reclama ao abrir.

## Redirecionar

`redirectTo` manda um endereço antigo para o novo. No caminho **vazio**, junte `pathMatch: 'full'`:

```ts
{ path: '', redirectTo: 'agenda', pathMatch: 'full' }
```

Sem o `full`, o vazio combinaria com o **começo de qualquer endereço**, e nada mais abriria. O compilador avisa quando falta.

## O que cabe numa rota

| Campo | Serve para |
| --- | --- |
| `title` | [Título da aba](/conceitos/titulos-e-transicoes-no-angular) |
| `children` | [Telas dentro de telas](/conceitos/rotas-aninhadas-no-angular) |
| `loadComponent` | [Baixar só quando precisar](/conceitos/carregamento-sob-demanda-no-angular) |
| `canActivate` | [Barrar a entrada](/conceitos/guards-no-angular) |
| `resolve` | [Buscar antes de abrir](/conceitos/resolvers-no-angular) |
| `data` | Informações fixas da rota |

> [!atencao] Abriu direto em `/agenda` e deu 404?
>
> O servidor procurou um arquivo com esse nome. Ele precisa devolver o `index.html` para qualquer endereço. Veja em [deploy](/conceitos/deploy-do-angular).
