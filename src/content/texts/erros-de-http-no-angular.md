> [!definicao]
>
> Uma chamada pode falhar de dois jeitos: o servidor **respondeu com erro** ou **não respondeu**. No Angular, os dois chegam como um **`HttpErrorResponse`**, e o campo **`status`** diz qual foi.

> [!analogia] O entregador que volta
>
> Ele volta sem entregar e explica o motivo. “O prédio não existe” e “você não tem autorização” não mudam se ele tentar de novo. “Ninguém atendeu a porta” talvez mude, **daqui a pouco**. Insistir só faz sentido no último caso.

```animacao
entregador-que-volta-angular
```

## O que cada status pede

| `status` | O que houve | O que fazer |
| --- | --- | --- |
| `0` | Sem rede, CORS ou tempo esgotado | Oferecer nova tentativa |
| `400` ou `422` | Os dados não servem | Mostrar ao lado do campo |
| `401` | Não entrou, ou a sessão venceu | Ir para o login |
| `403` | Entrou, mas não pode | Explicar |
| `404` | Não existe | Mostrar “não encontrado” |
| `500` a `599` | O servidor falhou | Tentar de novo, com calma |

De onde vêm esses números está em [HTTP](/conceitos/http).

## Traduzir o erro

O componente não deveria conhecer números de status. Uma função troca o erro técnico por uma frase:

```ts mensagem-de-erro.ts
import { HttpErrorResponse } from '@angular/common/http';

export function mensagemDeErro(erro: unknown): string {
  if (!(erro instanceof HttpErrorResponse)) return 'Algo deu errado do nosso lado.';
  switch (erro.status) {
    case 0:
      return 'Sem conexão com a clínica. Confira a internet.';
    case 403:
      return 'Só a equipe da clínica pode ver isto.';
    case 404:
      return 'Não achamos esse pet.';
    default:
      return 'A clínica está com problemas. Tente daqui a pouco.';
  }
}
```

```ts ficha.ts
import { httpResource } from '@angular/common/http';
import { Component, computed, input } from '@angular/core';
import { mensagemDeErro } from './mensagem-de-erro';

@Component({
  selector: 'app-ficha',
  template: `
    @if (erro(); as texto) {
      <p role="alert">{{ texto }}</p>
      <button (click)="pet.reload()">Tentar de novo</button>
    } @else if (pet.hasValue()) {
      <p>{{ pet.value().nome }}</p>
    }
  `,
})
export class Ficha {
  readonly id = input.required<number>();
  protected readonly pet = httpResource<{ nome: string }>(() => `/api/pets/${this.id()}`);
  protected readonly erro = computed(() => {
    const e = this.pet.error();
    return e ? mensagemDeErro(e) : '';
  });
}
```

O corpo da resposta fica em **`erro.error`**. Se a API manda a lista de campos inválidos, é ali que ela está.

## Tentar de novo, com juízo

```ts insistir-interceptor.ts
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { retry, throwError, timer } from 'rxjs';

const PASSAGEIROS = [0, 502, 503, 504];

export const insistirInterceptor: HttpInterceptorFn = (pedido, seguir) => {
  if (pedido.method !== 'GET') return seguir(pedido);

  return seguir(pedido).pipe(
    retry({
      count: 2,
      delay: (erro: HttpErrorResponse, tentativa) =>
        PASSAGEIROS.includes(erro.status) ? timer(200 * 2 ** tentativa) : throwError(() => erro),
    }),
  );
};
```

Ele tenta mais duas vezes, esperando 400 e depois 800 ms. A espera que cresce dá um respiro ao servidor. E um 404 sai na hora, sem insistir.

> [!nao] Repetir um `POST`
>
> O servidor pode ter gravado e só a resposta se perdeu. Repetir cria **dois**. Insista só em leituras, ou use [idempotência](/conceitos/idempotencia).

## Devolver algo no lugar

Com `catchError`, um serviço troca o erro por um valor:

```ts cotacao.ts
import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { catchError, of } from 'rxjs';

@Service()
export class Cotacao {
  private readonly http = inject(HttpClient);
  readonly dolar$ = this.http
    .get<number>('/api/dolar', { timeout: 3000 })
    .pipe(catchError(() => of(null)));
}
```

> [!nao] `catchError(() => of([]))` em tudo
>
> A tela diz “nenhuma consulta hoje” quando, na verdade, o servidor caiu. Esconda o erro só onde o dado é **enfeite**.

## Sessão vencida

O `401` costuma ser tratado uma vez só, num [interceptador](/conceitos/interceptadores-no-angular) que leva ao login. Veja em [autenticação](/conceitos/autenticacao-no-angular).

> [!atencao] Status 0 e a API está no ar
>
> Quase sempre é CORS, a regra do navegador para endereços diferentes. Ele recebeu a resposta e a escondeu do seu código. O motivo verdadeiro aparece no console, em vermelho.
