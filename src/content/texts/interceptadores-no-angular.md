> [!definicao]
>
> Um **interceptador** é uma função por onde passam **todas** as chamadas HTTP. Ele pode acrescentar um cabeçalho, medir o tempo, tentar de novo ou tratar um erro, **sem que os serviços saibam**.

> [!analogia] O pedágio da estrada
>
> Todo carro passa pela cabine, na ida e na volta. Ali se cola o adesivo, anota-se a placa ou se barra quem não pode seguir. Nenhum motorista precisa lembrar disso: a estrada **já passa por ali**.

```animacao
pedagio-da-estrada-angular
```

## Pôr o token em toda chamada

```bash
ng generate interceptor token
```

```ts token-interceptor.ts
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Sessao } from './sessao';

export const tokenInterceptor: HttpInterceptorFn = (pedido, seguir) => {
  const token = inject(Sessao).token();

  if (!token || !pedido.url.startsWith('/api/')) {
    return seguir(pedido);
  }
  return seguir(pedido.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
```

O pedido é **imutável**: ninguém o altera. Você faz uma cópia mudada, com **`clone`**, e a passa adiante com `seguir`. O `inject` funciona aqui porque o interceptador roda num [contexto de injeção](/conceitos/contexto-de-injecao-no-angular).

> [!nao] Mandar o token para qualquer endereço
>
> Sem o teste do `startsWith`, uma chamada para um serviço de terceiros levaria a credencial do seu usuário. Confira sempre o destino.

## Ligar

```ts app.config.ts
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig } from '@angular/core';
import { esperaInterceptor } from './espera-interceptor';
import { tokenInterceptor } from './token-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [provideHttpClient(withInterceptors([esperaInterceptor, tokenInterceptor]))],
};
```

A lista é a ordem **da ida**. Na volta, a resposta passa ao contrário: o último da lista a vê primeiro.

## Agir na volta

O `seguir` devolve um [fluxo](/conceitos/observables-no-angular), e nele cabem operadores. Este acende um aviso de “carregando” para o aplicativo inteiro:

```ts espera-interceptor.ts
import { HttpContextToken, HttpInterceptorFn } from '@angular/common/http';
import { Service, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';

export const EM_SILENCIO = new HttpContextToken<boolean>(() => false);

@Service()
export class Espera {
  readonly abertas = signal(0);
}

export const esperaInterceptor: HttpInterceptorFn = (pedido, seguir) => {
  if (pedido.context.get(EM_SILENCIO)) {
    return seguir(pedido);
  }
  const espera = inject(Espera);
  espera.abertas.update((n) => n + 1);
  return seguir(pedido).pipe(finalize(() => espera.abertas.update((n) => n - 1)));
};
```

O **`finalize`** roda se der certo, se der erro ou se for cancelado. Por isso o contador nunca fica preso.

## Um recado para o interceptador

Às vezes uma chamada deve passar sem parar no pedágio. O **`HttpContext`** leva um recado que **não vai para o servidor**:

```ts ping.ts
import { HttpClient, HttpContext } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { EM_SILENCIO } from './espera-interceptor';

@Service()
export class Ping {
  private readonly http = inject(HttpClient);

  checar() {
    return this.http.get('/api/ping', { context: new HttpContext().set(EM_SILENCIO, true) });
  }
}
```

## O que cabe aqui

> [!sim] O que vale para todas
>
> Token, idioma, registro de tempo, [nova tentativa](/conceitos/erros-de-http-no-angular), sessão vencida.

> [!nao] Regra de uma tela só
>
> Fica no serviço daquela tela. Interceptador cheio de `if (pedido.url…)` vira um quarto de bagunça.

## O jeito antigo

Projetos mais velhos têm **classes** com `implements HttpInterceptor`, registradas em `HTTP_INTERCEPTORS`. Elas só funcionam com `withInterceptorsFromDi()`. A documentação recomenda as funções, porque a ordem delas é previsível.

> [!atencao] Uma resposta sem ir ao servidor
>
> O interceptador pode nem chamar `seguir` e devolver `of(new HttpResponse({ body }))`. Serve para um cache ou para simular uma API que ainda não existe.
