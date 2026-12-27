> [!definicao]
>
> Um **provider** (provedor) é uma **receita**: “quando pedirem X, entregue Y”. O `@Service()` já cria uma receita automática. Você escreve a sua quando quer entregar **outra coisa** no lugar.

> [!analogia] A farmácia e o genérico
>
> A receita diz o nome do remédio. A farmacêutica pode entregar o de marca, o genérico, ou manipular um na hora. O paciente **pede a mesma coisa** e toma a mesma dose. O provider é a decisão feita atrás do balcão.

```animacao
farmacia-e-generico-angular
```

## A forma completa

```ts notificador.ts
import { Service } from '@angular/core';

@Service()
export class Notificador {
  avisar(texto: string) {
    return `e-mail: ${texto}`;
  }
}

export class NotificadorDeCelular extends Notificador {
  override avisar(texto: string) {
    return `celular: ${texto}`;
  }
}
```

```ts app.config.ts
import { ApplicationConfig } from '@angular/core';
import { Notificador, NotificadorDeCelular } from './notificador';

export const appConfig: ApplicationConfig = {
  providers: [{ provide: Notificador, useClass: NotificadorDeCelular }],
};
```

`provide` é o **pedido**; `useClass` é a **entrega**. Todo componente que chama `inject(Notificador)` recebe agora a versão de celular, sem saber da troca.

## As quatro entregas

| Chave | Entrega | Bom para |
| --- | --- | --- |
| `useClass` | Um exemplar de outra classe | Trocar o comportamento |
| `useValue` | Algo que já existe | Configuração, peça falsa em teste |
| `useFactory` | O que a função devolver | Decidir na hora |
| `useExisting` | O exemplar de outro pedido | Dois nomes para a mesma peça |

## Decidir na hora

A função do `useFactory` pode chamar `inject`:

```ts fabrica.ts
import { Provider, Service, inject } from '@angular/core';
import { Notificador, NotificadorDeCelular } from './notificador';

@Service()
export class Preferencias {
  readonly canal: string = 'celular';
}

export const notificadorEscolhido: Provider = {
  provide: Notificador,
  useFactory: () =>
    inject(Preferencias).canal === 'celular' ? new NotificadorDeCelular() : new Notificador(),
};
```

Se a escolha é sempre a mesma e o serviço é seu, dá para pôr a função dentro dele: `@Service({ factory: () => … })`.

## Apelido não é cópia

```ts apelido.ts
import { Provider } from '@angular/core';
import { Notificador, NotificadorDeCelular } from './notificador';

export const comApelido: Provider[] = [
  NotificadorDeCelular,
  { provide: Notificador, useExisting: NotificadorDeCelular },
];

export const comCopia: Provider[] = [
  NotificadorDeCelular,
  { provide: Notificador, useClass: NotificadorDeCelular },
];
```

Com **`useExisting`**, pedir um ou outro devolve **o mesmo exemplar**. Com `useClass`, nascem **dois**, cada um com os seus dados. Trocar um pelo outro é a origem de muito “mas eu acabei de salvar!”.

## Onde escrever a receita

| Lugar | Vale para |
| --- | --- |
| Dentro do `@Service()` | O aplicativo inteiro |
| `providers` em `app.config.ts` | O aplicativo inteiro, e vence a anterior |
| `providers` numa [rota](/conceitos/rotas-no-angular) | Aquela área do site |
| `providers` num componente | Ele e os filhos |

As duas últimas criam exemplares separados. É a [hierarquia de injetores](/conceitos/hierarquia-de-injetores-no-angular).

## As funções provide

`provideRouter()` e `provideHttpClient()` devolvem **pacotes de receitas**. Você pode fazer a sua, com `makeEnvironmentProviders`, para que o `app.config.ts` leia como uma lista de compras:

```ts prover-avisos.ts
import { makeEnvironmentProviders } from '@angular/core';
import { Notificador, NotificadorDeCelular } from './notificador';

export function provideAvisos() {
  return makeEnvironmentProviders([{ provide: Notificador, useClass: NotificadorDeCelular }]);
}
```

> [!atencao] Não troque por trocar
>
> A maioria dos serviços vive bem com `@Service()` puro. Provider manual serve quando existe **mais de uma** entrega possível: teste, ambiente ou cliente diferente.
