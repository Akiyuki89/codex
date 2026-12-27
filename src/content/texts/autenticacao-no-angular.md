> [!definicao]
>
> **Autenticação** é saber **quem é** a pessoa. **Autorização** é saber **o que ela pode**. No Angular, um serviço guarda quem entrou, e guard, interceptador e tela perguntam a ele. Quem decide de verdade é o servidor.

> [!analogia] A pulseira do parque
>
> Na bilheteria, você mostra o documento **uma vez** e ganha uma pulseira. Nos brinquedos, ninguém pede documento: olham a pulseira. A dourada entra na área VIP. Ela vence à noite, e aí é voltar à bilheteria.

```animacao
pulseira-do-parque-angular
```

## Onde guardar a prova

| Lugar | Um XSS consegue ler? |
| --- | --- |
| Cookie `HttpOnly`, `Secure`, `SameSite` | Não |
| Memória, num signal | Só enquanto a página está aberta |
| `localStorage` | **Sim**, e leva embora |

Com o cookie, o navegador o envia sozinho, e o seu código nunca vê o token. É o caminho deste artigo.

## A sessão

```ts sessao.ts
import { HttpClient } from '@angular/common/http';
import { Service, computed, inject, signal } from '@angular/core';
import { catchError, firstValueFrom, of } from 'rxjs';

export type Usuario = { nome: string; papel: 'tutor' | 'veterinario' };

@Service()
export class Sessao {
  private readonly http = inject(HttpClient);
  private readonly quem = signal<Usuario | null>(null);

  readonly usuario = this.quem.asReadonly();
  readonly entrou = computed(() => this.quem() !== null);

  async recuperar() {
    const pedido = this.http.get<Usuario>('/api/eu').pipe(catchError(() => of(null)));
    this.quem.set(await firstValueFrom(pedido));
  }

  async entrar(email: string, senha: string) {
    this.quem.set(await firstValueFrom(this.http.post<Usuario>('/api/entrar', { email, senha })));
  }

  async sair() {
    await firstValueFrom(this.http.post('/api/sair', null));
    this.quem.set(null);
  }

  venceu() {
    this.quem.set(null);
  }
}
```

O **`recuperar`** responde à pergunta “quem sou eu?” quando a página recarrega. Sem ele, a pessoa parece deslogada a cada F5.

## As peças que perguntam

```ts app.config.ts
import { HttpErrorResponse, HttpInterceptorFn, provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, inject, provideAppInitializer } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { Sessao } from './sessao';

export const logadoGuard: CanActivateFn = (_rota, estado) =>
  inject(Sessao).entrou() ||
  inject(Router).createUrlTree(['/entrar'], { queryParams: { voltar: estado.url } });

export const sessaoVencida: HttpInterceptorFn = (pedido, seguir) => {
  const sessao = inject(Sessao);
  const router = inject(Router);
  return seguir(pedido).pipe(
    catchError((erro: HttpErrorResponse) => {
      if (erro.status === 401 && sessao.entrou()) {
        sessao.venceu();
        router.navigate(['/entrar'], { queryParams: { voltar: router.url } });
      }
      return throwError(() => erro);
    }),
  );
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(withInterceptors([sessaoVencida])),
    provideAppInitializer(() => inject(Sessao).recuperar()),
  ],
};
```

- O [guard](/conceitos/guards-no-angular) manda ao login e lembra para onde a pessoa ia.
- O [interceptador](/conceitos/interceptadores-no-angular) percebe a sessão vencida **no meio do uso**, em qualquer pedido.
- O [inicializador](/conceitos/inicializacao-do-angular) recupera a sessão **antes** da primeira tela. Assim, o login não pisca para quem já entrou.

> [!nao] Olhar só `erro.status === 401`, sem perguntar se havia sessão
>
> O próprio “quem sou eu?” de um visitante responde 401, e ele seria jogado no login ao abrir a página inicial.

## Voltar para onde ia

```ts destino.ts
export function destinoSeguro(voltar: string | null): string {
  return voltar?.startsWith('/') && !voltar.startsWith('//') ? voltar : '/';
}
```

> [!nao] Navegar para o `voltar` sem conferir
>
> Um link malicioso manda a pessoa a `//site-falso.example` logo depois do login. Só aceite caminho do próprio site.

## Mostrar conforme o papel

```html
@if (sessao.usuario()?.papel === 'veterinario') {
  <button type="button" (click)="receitar()">Receitar</button>
}
```

Isso é **gentileza**: poupa a pessoa de um botão que daria erro. Quem não é veterinário ainda pode chamar a API na mão, e o servidor precisa responder 403.

Se a checagem se repete em muitos lugares, vire-a numa [diretiva](/conceitos/diretivas-estruturais-no-angular).

> [!atencao] Não escreva o login do zero
>
> Senha, recuperação, segundo fator e bloqueio por tentativa são difíceis de acertar. Um serviço de identidade ou a autenticação do seu framework de servidor já resolveram isso. No Angular, sobra o que está aqui.
