> [!definicao]
>
> Aqui as peças da trilha trabalham **juntas**. Em três partes, a clínica Bicho Bom ganha uma agenda: ver as consultas do dia, marcar, desmarcar, testar e publicar. Tudo roda na sua máquina, sem servidor.

> [!analogia] A planta antes do tijolo
>
> Nenhuma obra começa pela parede. Primeiro a **planta**, com o lugar da porta e da janela. Depois a **água e a luz**. Por fim, a **vistoria**, e só então alguém recebe a chave. As três partes seguem essa ordem.

## O que vamos construir

```arvore
src/app/
  agenda/
    consultas.ts
    agenda-do-dia.ts
    marcar-consulta.ts
  comum/
    api-de-mentira.ts
  app.config.ts
  app.routes.ts
  app.ts
```

As pastas são por [assunto](/conceitos/organizacao-de-projeto-angular). O `marcar-consulta.ts` fica para a parte 2.

```bash
ng new clinica --style=css --ssr=false
cd clinica
ng serve
```

## Passo 1: uma API de mentira

Um [interceptador](/conceitos/interceptadores-no-angular) pode responder no lugar da rede. O resto do projeto fala HTTP de verdade, e trocar pela API real será apagar **uma linha**.

```ts comum/api-de-mentira.ts
import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { delay, of, throwError } from 'rxjs';

type Consulta = { id: number; pet: string; tutor: string; hora: string };

let agenda: Consulta[] = [
  { id: 1, pet: 'Pipoca', tutor: 'Marina', hora: '09:00' },
  { id: 2, pet: 'Mingau', tutor: 'Otávio', hora: '10:30' },
  { id: 3, pet: 'Farofa', tutor: 'Marina', hora: '14:00' },
];

export const apiDeMentira: HttpInterceptorFn = (pedido, seguir) => {
  if (!pedido.url.startsWith('/api/consultas')) return seguir(pedido);
  const responder = (body: unknown, status = 200) =>
    of(new HttpResponse({ body, status })).pipe(delay(300));

  if (pedido.method === 'POST') {
    const nova = pedido.body as Omit<Consulta, 'id'>;
    if (agenda.some((c) => c.hora === nova.hora)) {
      return throwError(() => new HttpErrorResponse({ status: 409, url: pedido.url }));
    }
    const criada = { ...nova, id: Math.max(0, ...agenda.map((c) => c.id)) + 1 };
    agenda = [...agenda, criada];
    return responder(criada, 201);
  }
  if (pedido.method === 'DELETE') {
    const id = Number(pedido.url.split('/').at(-1));
    agenda = agenda.filter((c) => c.id !== id);
    return responder(null, 204);
  }
  return responder([...agenda].sort((a, b) => a.hora.localeCompare(b.hora)));
};
```

O `delay(300)` imita a rede. Sem ele, você nunca veria a tela de espera, e ela ficaria sem teste.

## Passo 2: o serviço

```ts agenda/consultas.ts
import { HttpClient, httpResource } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export type Consulta = { id: number; pet: string; tutor: string; hora: string };

@Service()
export class Consultas {
  private readonly http = inject(HttpClient);
  readonly lista = httpResource<Consulta[]>(() => '/api/consultas', { defaultValue: [] });

  async marcar(nova: Omit<Consulta, 'id'>) {
    await firstValueFrom(this.http.post<Consulta>('/api/consultas', nova));
    this.lista.reload();
  }

  async desmarcar(id: number) {
    await firstValueFrom(this.http.delete(`/api/consultas/${id}`));
    this.lista.reload();
  }
}
```

Ler é com [`httpResource`](/conceitos/http-resource-no-angular); alterar é com o `HttpClient`. Depois de alterar, o `reload` busca de novo, e a tela mostra o que o servidor **realmente** guardou.

## Passo 3: a tela

```ts agenda/agenda-do-dia.ts
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Consultas } from './consultas';

@Component({
  selector: 'app-agenda-do-dia',
  imports: [RouterLink],
  template: `
    <h1 tabindex="-1">Agenda de hoje</h1>
    <label>Filtrar <input #filtro (input)="texto.set(filtro.value)" /></label>
    <a routerLink="/marcar">Marcar consulta</a>

    @if (consultas.lista.error()) {
      <p role="alert">A agenda não abriu.</p>
      <button type="button" (click)="consultas.lista.reload()">Tentar de novo</button>
    } @else {
      <p role="status">{{ consultas.lista.isLoading() ? 'Buscando…' : visiveis().length + ' na agenda' }}</p>
      <ul>
        @for (c of visiveis(); track c.id) {
          <li>
            {{ c.hora }} {{ c.pet }}, de {{ c.tutor }}
            <button type="button" [aria-label]="'Desmarcar ' + c.pet" (click)="consultas.desmarcar(c.id)">Desmarcar</button>
          </li>
        }
      </ul>
    }
  `,
})
export class AgendaDoDia {
  protected readonly consultas = inject(Consultas);
  protected readonly texto = signal('');

  protected readonly visiveis = computed(() => {
    if (this.consultas.lista.error()) return [];
    const busca = this.texto().trim().toLowerCase();
    return this.consultas.lista
      .value()
      .filter((c) => `${c.pet} ${c.tutor}`.toLowerCase().includes(busca));
  });
}
```

O filtro **não** altera a lista: o [`computed`](/conceitos/computed-no-angular) calcula o que mostrar. Ele olha o erro antes, porque ler o `value()` de uma busca que falhou lança o próprio erro.

## Passo 4: ligar

```ts app.routes.ts
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Agenda | Bicho Bom',
    loadComponent: () => import('./agenda/agenda-do-dia').then((m) => m.AgendaDoDia),
  },
];
```

```ts app.config.ts
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { apiDeMentira } from './comum/api-de-mentira';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([apiDeMentira])),
  ],
};
```

```ts app.ts
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `<main><router-outlet /></main>`,
})
export class App {}
```

Apague o `app.html`, o `app.css` e o `app.spec.ts`, que eram do exemplo.

> [!sim] Confira
>
> A tela mostra “Buscando…” por um instante, e depois “3 na agenda”, em ordem de hora. Digite `marina`: sobram Pipoca e Farofa. Desmarque a Pipoca, e ela some.

## Se algo não saiu

| Sintoma | Olhe |
| --- | --- |
| Lista vazia e erro 404 no console | O interceptador entrou no `withInterceptors`? |
| Tela em branco | O console: quase sempre falta um `imports` |
| O link “Marcar consulta” não abre nada | Certo: a rota chega na próxima parte |

> [!atencao] Próxima parte
>
> [O formulário](/conceitos/projeto-clinica-agendamento-com-angular): marcar uma consulta, tratar o horário ocupado e voltar para a agenda.
