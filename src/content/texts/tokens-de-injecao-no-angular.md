> [!definicao]
>
> Um **token de injeção** é uma **ficha** que representa um pedido. Uma classe já serve de ficha. Para textos, números, funções e objetos de configuração, você cria a ficha com **`InjectionToken`**.

> [!analogia] A chapelaria do teatro
>
> Você entrega o casaco e recebe uma **ficha numerada**. Na saída, mostra a ficha e recebe exatamente o seu casaco. Descrever “um casaco preto” não funciona: há vinte iguais. O token é a ficha: única, e só ela busca aquele objeto.

```animacao
chapelaria-do-teatro-angular
```

## Por que uma interface não serve

```ts
interface Configuracao {
  urlDaApi: string;
}

inject(Configuracao); // não compila: a interface só existe como tipo
```

Interfaces somem quando o TypeScript vira JavaScript. O Angular procura a peça **com o programa rodando**, e ali não sobrou nada para usar como chave.

## Criar a ficha

```ts configuracao.ts
import { InjectionToken } from '@angular/core';

export interface Configuracao {
  urlDaApi: string;
  itensPorPagina: number;
}

export const CONFIGURACAO = new InjectionToken<Configuracao>('configuração da clínica');
```

O texto serve só para aparecer nas mensagens de erro. O que identifica a ficha é o **objeto**: dois tokens com o mesmo texto são pedidos diferentes.

```ts app.config.ts
import { ApplicationConfig } from '@angular/core';
import { CONFIGURACAO } from './configuracao';

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: CONFIGURACAO, useValue: { urlDaApi: '/api', itensPorPagina: 20 } },
  ],
};
```

```ts lista.ts
import { Component, inject } from '@angular/core';
import { CONFIGURACAO } from './configuracao';

@Component({
  selector: 'app-lista',
  template: `<p>{{ config.itensPorPagina }} por página</p>`,
})
export class Lista {
  protected readonly config = inject(CONFIGURACAO);
}
```

O `config` já sai com o tipo certo, sem você escrever nada.

## Com valor padrão

Com **`factory`**, a ficha funciona sem nenhuma linha no `app.config.ts`:

```ts memoria.ts
import { DOCUMENT, InjectionToken, inject } from '@angular/core';

export const ARMARIO = new InjectionToken<Storage | null>('armário do navegador', {
  factory: () => inject(DOCUMENT).defaultView?.localStorage ?? null,
});
```

É um ótimo jeito de embrulhar o que é do navegador: num teste, você entrega um armário falso. Repare no **`DOCUMENT`**, um token que o próprio Angular oferece para não depender do `document` solto.

## Várias respostas para um pedido

Com **`multi: true`**, cada provider **acrescenta** em vez de substituir:

```ts regras.ts
import { InjectionToken, Provider } from '@angular/core';

export type Regra = (peso: number) => string | null;

export const REGRAS = new InjectionToken<Regra[]>('regras da balança');

export const regrasDaClinica: Provider[] = [
  { provide: REGRAS, useValue: (p: number) => (p <= 0 ? 'peso inválido' : null), multi: true },
  { provide: REGRAS, useValue: (p: number) => (p > 90 ? 'confira a balança' : null), multi: true },
];
```

`inject(REGRAS)` devolve uma **lista** com as duas. Uma extensão nova entra sem mexer nas que existem.

> [!nao] Misturar com e sem `multi`
>
> O mesmo token precisa ser sempre um ou outro. A mistura dá erro quando o aplicativo abre.

## Pedido que pode falhar

```ts talvez.ts
import { Service, inject } from '@angular/core';
import { CONFIGURACAO } from './configuracao';

@Service()
export class Paginacao {
  private readonly config = inject(CONFIGURACAO, { optional: true });
  readonly tamanho = this.config?.itensPorPagina ?? 10;
}
```

Com `optional`, a falta vira `null` em vez do erro `NG0201`.

## Rodar algo antes de abrir

`provideAppInitializer(() => …)` é uma lista `multi` por dentro: cada função roda **antes da primeira tela**, e o Angular espera se ela devolver uma Promise. Use para buscar a configuração, com moderação: o visitante olha para uma tela vazia enquanto isso.

> [!atencao] Nome em maiúsculas
>
> Por costume, tokens se escrevem como constantes: `CONFIGURACAO`, `LOCALE_ID`. Assim, quem lê sabe que ali não há uma classe.
