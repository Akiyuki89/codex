> [!definicao]
>
> Uma **biblioteca** é um projeto Angular que não abre sozinho: entrega componentes, serviços e funções para **outros projetos** importarem. O Angular Material é uma. A da sua empresa, com o botão e as cores da marca, pode ser outra.

> [!analogia] A caixa de ferramentas do prédio
>
> Cada apartamento podia ter a sua furadeira, usada duas vezes por ano. O condomínio compra **uma boa**, deixa no armário da portaria com uma **lista na porta**, e alguém cuida dela. O que não está na lista é do zelador.

```animacao
ferramentas-do-predio-angular
```

## Criar

```bash
ng generate library bicho-ui
```

```arvore
projects/bicho-ui/
  package.json
  src/
    public-api.ts
    lib/
      bicho-ui.ts
      bicho-ui.spec.ts
```

Troque o componente de exemplo pelo seu:

```ts projects/bicho-ui/src/lib/etiqueta.ts
import { Component, input } from '@angular/core';

@Component({
  selector: 'bicho-etiqueta',
  template: `<ng-content />`,
  host: { '[class]': 'tom()' },
  styles: `
    :host {
      border-radius: 999px;
      padding: 0.1rem 0.6rem;
      background: var(--bicho-etiqueta-fundo, lightgray);
    }
    :host(.urgente) {
      background: tomato;
    }
  `,
})
export class BichoEtiqueta {
  readonly tom = input<'normal' | 'urgente'>('normal');
}
```

```ts projects/bicho-ui/src/public-api.ts
export * from './lib/etiqueta';
```

O **`public-api.ts`** é a lista na porta do armário. O que não está nele, ninguém de fora importa, e você pode mudar à vontade.

## Construir e usar

```bash
ng build bicho-ui
```

```arvore
dist/bicho-ui/
  package.json
  fesm2022/
    bicho-ui.mjs
  types/
    bicho-ui.d.ts
```

No mesmo repositório, o nome já funciona, porque a CLI criou um atalho no `tsconfig.json`:

```ts
import { BichoEtiqueta } from 'bicho-ui';
```

> [!nao] “Cannot find module 'bicho-ui'”
>
> O atalho aponta para `dist/bicho-ui`, e a pasta ainda não existe. Rode o `ng build bicho-ui` antes. Durante o desenvolvimento, deixe `ng build bicho-ui --watch` num segundo terminal.

## O Angular é de quem usa

```json package.json
{
  "name": "@bichobom/ui",
  "version": "1.0.0",
  "peerDependencies": {
    "@angular/common": "^22.3.0",
    "@angular/core": "^22.3.0"
  },
  "sideEffects": false,
  "exports": { ".": "./src/public-api.ts" }
}
```

**`peerDependencies`** quer dizer “use o Angular que o projeto já tem”. Se ele fosse uma dependência comum, poderiam existir **dois** Angulars na página, e a [injeção](/conceitos/injecao-de-dependencia-no-angular) pararia de se entender.

Uma biblioteca construída com a 22 é para projetos na 22 ou mais novos. Construa com a **mais antiga** que você precisa atender.

## Portas separadas

Uma biblioteca grande pode ter mais de uma entrada, para quem usa o botão não levar o calendário:

```bash
ng generate entry-point calendario --project bicho-ui
```

Aí se importa de `bicho-ui/calendario`. É o que o Material faz com `@angular/material/button`.

## Publicar

```bash
cd dist/bicho-ui
npm publish
```

Publica-se a pasta **`dist`**, e não o código-fonte. Para uso interno, configure um registro privado, ou o pacote fica público no npm. Mudou o nome de uma entrada? Isso quebra quem usa, e pede número novo na frente, de 1 para 2.

## Vale a pena?

> [!sim] Três aplicações com o mesmo visual
>
> Uma correção chega às três.

> [!nao] Uma aplicação só
>
> Uma pasta `comum` faz o mesmo, sem versão, sem publicação e sem espera.

> [!atencao] Teste para quem usa
>
> Junto com o componente, entregue um [harness](/conceitos/harnesses-no-angular). Os testes dos outros projetos param de depender do HTML de dentro.
