> [!definicao]
>
> Os injetores formam uma **árvore**, igual à dos componentes. Um pedido começa no próprio componente e **sobe** até achar alguém que saiba entregar. Por isso o mesmo serviço pode ser **único** ou ter **um exemplar por parte da tela**.

> [!analogia] Procurar açúcar
>
> Faltou açúcar no bolo. Você olha na **sua cozinha**. Não tem? Bate no **vizinho**. Nada? Vai ao **mercado**, que atende o bairro inteiro. O primeiro que tiver resolve, e você não continua andando.

```animacao
procurar-acucar-angular
```

## Um serviço para cada cartão

Imagine três cronômetros de cirurgia na tela. Se o serviço fosse único, todos contariam juntos.

```ts cronometro.ts
import { Service, signal } from '@angular/core';

@Service({ autoProvided: false })
export class Cronometro {
  readonly minutos = signal(0);

  avancar() {
    this.minutos.update((m) => m + 1);
  }
}
```

**`autoProvided: false`** diz: “não me crie sozinho na raiz”. Alguém precisa me listar.

```ts cirurgia.ts
import { Component, inject, input } from '@angular/core';
import { Cronometro } from './cronometro';
import { Relogio } from './relogio';

@Component({
  selector: 'app-cirurgia',
  imports: [Relogio],
  providers: [Cronometro],
  template: `
    <p>{{ pet() }}: <app-relogio /></p>
    <button (click)="cronometro.avancar()">Mais um minuto</button>
  `,
})
export class Cirurgia {
  readonly pet = input.required<string>();
  protected readonly cronometro = inject(Cronometro);
}
```

```ts relogio.ts
import { Component, inject } from '@angular/core';
import { Cronometro } from './cronometro';

@Component({
  selector: 'app-relogio',
  template: `{{ cronometro.minutos() }} min`,
})
export class Relogio {
  protected readonly cronometro = inject(Cronometro);
}
```

Cada `<app-cirurgia>` ganha **o seu** cronômetro. O relógio, que está dentro, pede e recebe o da cirurgia dele: ele é o vizinho mais próximo.

## O caminho do pedido

**De baixo para cima**

```fluxo
O próprio componente
O componente pai, o avô, até o `App`
A rota, se ela tiver `providers`
A raiz: `app.config.ts` e tudo que é `@Service()`
Ninguém tem: erro `NG0201`
```

As duas primeiras etapas são os injetores dos **elementos**; as seguintes, os do **ambiente**.

## Onde guardar

| Quero | Faça |
| --- | --- |
| Um só no aplicativo | `@Service()` e mais nada |
| Um por área do site | `providers` na [rota](/conceitos/rotas-no-angular) |
| Um por componente | `autoProvided: false` e `providers` no componente |

O exemplar do componente **morre com ele**. Se o serviço tem `ngOnDestroy` ou usa `DestroyRef`, a limpeza roda nessa hora.

> [!nao] Listar em `providers` um serviço que deveria ser único
>
> O componente passa a ter uma caixa só dele. O sintoma: você salva numa tela, e a outra não vê. Se o serviço é `@Service()`, não o repita em `providers`.

## Mudar a busca

O segundo argumento do `inject` muda onde procurar:

| Opção | Efeito |
| --- | --- |
| `{ optional: true }` | Não achou? Devolve `null` |
| `{ self: true }` | Olha só no próprio elemento |
| `{ skipSelf: true }` | Pula o próprio e começa no pai |
| `{ host: true }` | Para no componente que contém o template |

O `skipSelf` é útil em árvores: uma pasta pode pedir a **pasta de cima**, sem achar a si mesma.

## providers ou viewProviders

Um componente que recebe conteúdo por [ng-content](/conceitos/projecao-de-conteudo-no-angular) tem dois tipos de morador: os do **seu template** e os que **vieram de fora**. Com `providers`, todos enxergam o serviço. Com **`viewProviders`**, só os do seu template.

> [!atencao] Parente conhecido
>
> No Vue, quem faz esse papel é o par [provide e inject](/conceitos/provide-e-inject); no React, o contexto. A diferença é que aqui o serviço chega pronto, criado e com as dependências dele resolvidas.
