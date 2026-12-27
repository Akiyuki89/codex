> [!definicao]
>
> Numa página comum, o navegador cuida do título, da rolagem e da troca de tela. Numa SPA, a página **nunca recarrega**, e esses cuidados passam a ser seus. O roteador do Angular tem uma opção para cada um.

> [!analogia] Virar a página do livro
>
> Num livro, cada página tem o **título do capítulo** no alto, você sempre começa **do topo**, e a folha **vira** diante dos seus olhos, em vez de trocar num piscar. São três detalhes. Sem eles, a leitura fica estranha, e você nem sabe dizer por quê.

```animacao
virar-a-pagina-angular
```

## O título da aba

O campo `title` da rota aceita um texto ou uma função:

```ts app.routes.ts
import { ResolveFn, Routes } from '@angular/router';
import { Ficha } from './ficha';
import { Inicio } from './inicio';

const tituloDaFicha: ResolveFn<string> = (rota) => `Pet ${rota.paramMap.get('id')}`;

export const routes: Routes = [
  { path: '', component: Inicio, title: 'Início' },
  { path: 'pets/:id', component: Ficha, title: tituloDaFicha },
];
```

Para juntar o nome da clínica em **todos**, troque a estratégia:

```ts titulo-da-clinica.ts
import { Service, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

@Service()
export class TituloDaClinica extends TitleStrategy {
  private readonly titulo = inject(Title);

  override updateTitle(estado: RouterStateSnapshot) {
    const pagina = this.buildTitle(estado);
    this.titulo.setTitle(pagina ? `${pagina} | Bicho Bom` : 'Bicho Bom');
  }
}
```

O título aparece na aba, no histórico, nos favoritos e é a **primeira coisa** que um leitor de tela anuncia. Uma página sem título próprio é um defeito de verdade.

## Tudo ligado

```ts app.config.ts
import { ApplicationConfig } from '@angular/core';
import {
  TitleStrategy,
  provideRouter,
  withInMemoryScrolling,
  withViewTransitions,
} from '@angular/router';
import { routes } from './app.routes';
import { TituloDaClinica } from './titulo-da-clinica';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(
      routes,
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }),
      withViewTransitions(),
    ),
    { provide: TitleStrategy, useExisting: TituloDaClinica },
  ],
};
```

## A rolagem

Sem configurar, você clica num link no fim da lista e a tela nova abre **já rolada até embaixo**. Com `scrollPositionRestoration: 'enabled'`:

| Ação | Onde a tela abre |
| --- | --- |
| Clicar num link | No topo |
| Botão Voltar | Onde a pessoa estava |
| Link com `#exames` | No elemento com esse `id`, por causa do `anchorScrolling` |

Para um link que só troca uma aba, `scroll="manual"` no `routerLink` evita o pulo para o topo.

## A transição

O **`withViewTransitions()`** usa a [View Transitions API](/conceitos/view-transitions) do navegador: ele fotografa a tela velha e a nova e mistura as duas. De fábrica, é um esmaecer. Para fazer um elemento **viajar** entre as telas, dê o mesmo nome a ele nas duas:

```css styles.css
.foto-do-pet {
  view-transition-name: foto-do-pet;
}

@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*),
  ::view-transition-old(*),
  ::view-transition-new(*) {
    animation: none;
  }
}
```

Essas regras vão no **`styles.css`**, o estilo global. No estilo do componente, elas não alcançam a camada da animação.

Num navegador sem suporte, a tela troca direto, sem erro. Desde a 22.3, esse recurso é estável.

> [!nao] Dois elementos com o mesmo `view-transition-name` na mesma tela
>
> O navegador cancela a transição inteira. Numa lista, só o item clicado deve receber o nome.

## Descrição para buscadores

O serviço **`Meta`**, irmão do `Title`, muda as etiquetas `<meta>`: `inject(Meta).updateTag({ name: 'description', content: '…' })`. Para que buscadores e redes sociais vejam isso com segurança, a página precisa sair pronta do [servidor](/conceitos/ssr-no-angular).

> [!atencao] E o foco?
>
> Ao trocar de tela, o foco do teclado fica perdido no link que sumiu. Leve-o ao título da tela nova. O passo a passo está em [acessibilidade](/conceitos/acessibilidade-no-angular).
