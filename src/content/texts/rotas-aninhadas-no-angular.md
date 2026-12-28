> [!definicao]
>
> **Rotas aninhadas** são telas que aparecem **dentro** de outra tela. A mãe tem o que não muda, como o cabeçalho da ficha e as abas. As filhas ocupam o miolo, uma de cada vez.

> [!analogia] A matriosca
>
> A boneca russa grande continua inteira, e **dentro dela** há espaço para outra. Você troca a boneca de dentro sem mexer na de fora. Cada boneca que recebe outra precisa ter um **vão**: o `<router-outlet />`.

```animacao
matriosca-de-telas-angular
```

## Uma ficha com abas

```ts app.routes.ts
import { Routes } from '@angular/router';
import { Exames } from './exames';
import { Ficha } from './ficha';
import { Resumo } from './resumo';

export const routes: Routes = [
  {
    path: 'pets/:id',
    component: Ficha,
    children: [
      { path: '', component: Resumo },
      { path: 'exames', component: Exames },
    ],
  },
];
```

```ts ficha.ts
import { Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-ficha',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <h1>Pet {{ id() }}</h1>
    <nav>
      <a routerLink="./" routerLinkActive="ativo" [routerLinkActiveOptions]="{ exact: true }">Resumo</a>
      <a routerLink="exames" routerLinkActive="ativo">Exames</a>
    </nav>
    <router-outlet />
  `,
})
export class Ficha {
  readonly id = input.required<string>();
}
```

| Endereço | O que aparece |
| --- | --- |
| `/pets/7` | Ficha com o Resumo dentro |
| `/pets/7/exames` | A **mesma** Ficha, com Exames dentro |

Ao trocar de aba, o `<h1>` nem pisca: a Ficha não foi recriada. O que estava digitado nela continua lá.

> [!nao] Esquecer o `<router-outlet />` na mãe
>
> O endereço muda, não aparece erro, e a filha **não é mostrada**. É a primeira coisa a conferir.

> [!nao] Pôr `component` e `redirectTo` na mesma rota
>
> Uma rota mostra uma tela **ou** manda para outra. O Angular recusa as duas juntas. O redirecionamento vai num filho de caminho vazio.

## A filha enxerga o id?

Desde a versão 22, **sim**, por padrão: `Exames` pode ter `id = input.required<string>()` e recebe o `:id` da mãe. Em versões antigas, era preciso ligar `paramsInheritanceStrategy: 'always'`.

## Só o layout

Às vezes as páginas públicas têm um rosto, e as da equipe, outro. Uma rota mãe **sem caminho** dá o layout sem aparecer no endereço:

```ts layouts.ts
import { Routes } from '@angular/router';
import { Exames } from './exames';
import { LayoutDaEquipe } from './layout-da-equipe';
import { Resumo } from './resumo';

export const comLayouts: Routes = [
  { path: 'sobre', component: Resumo },
  {
    path: '',
    component: LayoutDaEquipe,
    children: [{ path: 'laboratorio', component: Exames }],
  },
];
```

`/laboratorio` abre dentro do layout da equipe. `/sobre` abre sem ele.

A mãe também pode não ter **nenhum componente**: nesse caso, ela só agrupa as filhas para dividirem um [guard](/conceitos/guards-no-angular), um `resolve` ou `providers`.

## Duas áreas ao mesmo tempo

Um `<router-outlet name="lateral" />` cria uma segunda área, com rotas marcadas com `outlet: 'lateral'`. O endereço fica com parênteses, como `/pets(lateral:ajuda)`. É raro: um painel lateral comum costuma ser só um `@if`.

## Aninhar ou usar @if?

> [!sim] A pessoa quer voltar, recarregar ou mandar o link daquela parte
>
> Rota filha.

> [!nao] Uma dica que abre e fecha
>
> Um signal e um `@if` bastam.

> [!atencao] Passar dados da mãe para a filha
>
> O outlet não aceita `[entrada]` como um componente comum. Ponha os dados num [serviço](/conceitos/servicos-no-angular) listado nos `providers` da rota mãe: as filhas recebem o mesmo exemplar.
