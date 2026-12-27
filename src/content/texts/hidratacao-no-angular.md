> [!definicao]
>
> O HTML do servidor é uma **foto**: aparece, e os botões não funcionam. **Hidratação** é o Angular, já no navegador, **reconhecer** esse HTML e ligar os eventos nele, sem montar tudo de novo.

> [!analogia] A casa com a fachada pronta
>
> De fora, está linda: porta, janela, campainha. O eletricista chega depois e vai **ligando os fios** em cada tomada que já está na parede. Se a planta dele mostra uma tomada onde só há tijolo, ele para e reclama.

```animacao
eletricista-na-casa-angular
```

## Já vem ligada

O `ng add @angular/ssr` põe `provideClientHydration()` no `app.config.ts`. Em desenvolvimento, o console confirma:

```text Console
Angular hydrated 2 component(s) and 23 node(s), 0 component(s) were skipped. 0 defer block(s) were configured to use incremental hydration. Learn more at https://v22.angular.dev/guide/hydration.
```

E se alguém clicar **antes** de os fios estarem ligados? O Angular anota o clique e o repete assim que o botão funciona. O nome disso é *event replay*, e vem ligado junto.

## Código que só existe no navegador

```text Terminal do servidor
ERROR ReferenceError: window is not defined
```

Esse é o primeiro erro de quase todo mundo. No servidor não há janela, nem `localStorage`, nem tamanho de tela. O lugar certo é o [`afterNextRender`](/conceitos/ciclo-de-vida-no-angular), que **só roda no navegador**:

```ts largura.ts
import { Component, afterNextRender, signal } from '@angular/core';

@Component({
  selector: 'app-largura',
  template: `<p>Largura: {{ largura() ?? '…' }}</p>`,
})
export class Largura {
  protected readonly largura = signal<number | null>(null);

  constructor() {
    afterNextRender(() => this.largura.set(window.innerWidth));
  }
}
```

Os dois lados montam “…”. Depois da hidratação, o navegador põe o número. É essa ordem que evita o próximo erro.

## Quando os dois não combinam

```text Console, encurtado
NG0500: During hydration Angular expected <p> but the node was not found.

<app-quebra>
  …
  <p>…</p>
  <p>…</p>  <-- AT THIS LOCATION
  …
</app-quebra>
```

A seta mostra onde a planta e a parede discordaram. As causas de sempre:

| Causa | Conserto |
| --- | --- |
| Mexer no HTML à mão, com `appendChild` ou `innerHTML` | Deixe o template fazer, ou espere o `afterNextRender` |
| `@if` que pergunta se está no navegador | Mostre o mesmo nos dois e troque depois |
| `<table>` sem `<tbody>`, `<div>` dentro de `<p>` | O navegador conserta o HTML sozinho, e muda a planta |
| Extensão do navegador ou serviço que altera o HTML no caminho | Teste numa janela anônima |

Data e número aleatório raramente quebram a **estrutura**, mas fazem o texto trocar na frente da pessoa: “há 3 minutos” no servidor, “há 4” no navegador.

> [!nao] `isPlatformBrowser` dentro de um `@if` do template
>
> É a receita do erro. O servidor monta uma coisa, o navegador espera outra.

## Dois comportamentos, um nome

Quando um serviço inteiro muda de lado, troque-o pela [injeção](/conceitos/providers-no-angular), sem `if` espalhado:

```ts medidor.ts
import { ApplicationConfig, Service } from '@angular/core';

@Service()
export class Medidor {
  visitou(pagina: string) {
    navigator.sendBeacon('/medir', pagina);
  }
}

@Service({ autoProvided: false })
export class MedidorMudo {
  visitou(_pagina: string) {
    // No servidor, ninguém visitou nada ainda.
  }
}

export const configServidor: ApplicationConfig = {
  providers: [{ provide: Medidor, useClass: MedidorMudo }],
};
```

O que está no `app.config.server.ts` vale só lá, e ganha do comum.

## A saída de emergência

```html
<app-grafico-antigo ngSkipHydration />
```

O Angular **joga fora** o HTML daquele componente e o monta de novo. Serve para uma biblioteca que desenha por conta própria. Só vale na etiqueta de um componente.

> [!atencao] Um `setInterval` atrasa tudo
>
> O servidor espera a aplicação **sossegar** antes de enviar a página. Um relógio, ou uma conexão que nunca fecha, segura essa espera. Ligue-os dentro do `afterNextRender`.
