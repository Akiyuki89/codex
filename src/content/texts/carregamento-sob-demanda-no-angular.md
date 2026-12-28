> [!definicao]
>
> Por padrão, todas as telas viajam **juntas** na primeira visita. Com o **carregamento sob demanda** (*lazy loading*), cada tela vira um **arquivo separado**, baixado só quando a pessoa entra nela.

> [!analogia] A mala no bagageiro
>
> No avião, você leva à mão só o que vai usar no voo. O resto vai no bagageiro e aparece **quando for preciso**. Levar tudo no colo deixaria a entrada lenta para todo mundo. O primeiro acesso é o embarque.

```animacao
mala-no-bagageiro-angular
```

## Uma tela por vez

```ts app.routes.ts
import { Routes } from '@angular/router';
import { Inicio } from './inicio';

export const routes: Routes = [
  { path: '', component: Inicio },
  {
    path: 'relatorios',
    loadComponent: () => import('./relatorios').then((m) => m.Relatorios),
  },
  {
    path: 'laboratorio',
    loadChildren: () => import('./laboratorio/laboratorio.routes').then((m) => m.routes),
  },
];
```

O `import()` com parênteses é o [import dinâmico](/conceitos/modulos-es): devolve uma Promise e faz o construtor separar aquele arquivo. O **`loadComponent`** traz uma tela; o **`loadChildren`**, uma lista de rotas inteira.

```ts laboratorio/laboratorio.routes.ts
import { Routes } from '@angular/router';
import { Amostras } from './amostras';

export const routes: Routes = [
  { path: '', component: Amostras },
  { path: 'resultados', loadComponent: () => import('./resultados').then((m) => m.Resultados) },
];
```

Assim cada área do sistema tem o **seu** arquivo de rotas, e o principal fica curto.

Se o arquivo usa `export default class`, o `.then` some: `loadComponent: () => import('./relatorios')`.

## Ver que funcionou

Rode `ng build`. As telas sob demanda aparecem numa segunda lista, **Lazy chunk files**, com o nome de cada uma. Outra prova: com a aba Rede aberta no navegador, clique no link e veja um arquivo `.js` novo chegar.

> [!nao] Não separou?
>
> Em algum lugar há um `import { Relatorios } from './relatorios'` comum. Basta **um**, e o código volta para o pacote principal. Um arquivo que reexporta tudo, o `index.ts`, é um culpado frequente.

## Buscar o resto com calma

O preço aparece no clique: a tela espera o arquivo. O **pré-carregamento** resolve, baixando as outras telas **depois** que a primeira abriu:

```ts app.config.ts
import { ApplicationConfig } from '@angular/core';
import { PreloadAllModules, provideRouter, withPreloading } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes, withPreloading(PreloadAllModules))],
};
```

O nome fala em *modules* por história; ele vale também para `loadComponent`. Se baixar tudo for demais, escreva a sua estratégia:

```ts so-as-marcadas.ts
import { Service } from '@angular/core';
import { PreloadingStrategy, Route } from '@angular/router';
import { EMPTY, Observable } from 'rxjs';

@Service()
export class SoAsMarcadas implements PreloadingStrategy {
  preload(rota: Route, baixar: () => Observable<unknown>) {
    return rota.data?.['adiantar'] ? baixar() : EMPTY;
  }
}
```

Use `withPreloading(SoAsMarcadas)` e marque a rota com `data: { adiantar: true }`.

## O que separar

> [!sim] Áreas que pouca gente abre
>
> Relatórios, configurações, área da equipe.

> [!sim] Telas com biblioteca pesada
>
> Gráficos, mapas, editor de texto.

> [!nao] A primeira tela
>
> Ela é necessária **já**. Separá-la só acrescenta uma viagem.

> [!nao] Muitos níveis de sob demanda
>
> Uma mãe que baixa uma filha que baixa outra vira uma fila de esperas.

## E dentro de uma tela?

Para adiar um **pedaço** da tela, e não a rota inteira, use o bloco [@defer](/conceitos/defer-no-angular). Para um serviço pesado, o [injectAsync](/conceitos/contexto-de-injecao-no-angular).

> [!atencao] Publicou versão nova, e um clique deu erro
>
> Quem estava com o site aberto pede um arquivo que **não existe mais** no servidor. Trate a falha de navegação oferecendo recarregar, e mantenha os arquivos antigos no ar por um tempo.
