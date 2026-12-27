> [!definicao]
>
> O **`HttpTestingController`** fica no lugar da rede. O seu código pede normalmente; o pedido **para** na mão do teste, que o confere e decide a resposta. Sem servidor, sem internet, sempre igual.

> [!analogia] O dublê
>
> Na cena perigosa, quem pula do prédio é o dublê. Para a câmera, é o ator; para o diretor, é alguém que cai **do jeito combinado**, quantas vezes precisar. Ninguém espera o prédio pegar fogo de verdade.

```animacao
duble-de-cinema-angular
```

## O serviço

```ts pets.ts
import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable, catchError, of } from 'rxjs';

export type Pet = { id: number; nome: string };

@Service()
export class Pets {
  private readonly http = inject(HttpClient);

  buscar(nome: string): Observable<Pet[]> {
    return this.http
      .get<Pet[]>('/api/pets', { params: { nome } })
      .pipe(catchError(() => of([])));
  }
}
```

## O teste

```ts pets.spec.ts
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Pet, Pets } from './pets';

describe('Pets', () => {
  let rede: HttpTestingController;
  let recebido: Pet[] | undefined;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClientTesting()] });
    rede = TestBed.inject(HttpTestingController);
    recebido = undefined;
    TestBed.inject(Pets).buscar('pip').subscribe((lista) => (recebido = lista));
  });

  afterEach(() => rede.verify());

  it('pede com o filtro e entrega a lista', () => {
    const pedido = rede.expectOne('/api/pets?nome=pip');
    expect(pedido.request.method).toBe('GET');
    pedido.flush([{ id: 7, nome: 'Pipoca' }]);
    expect(recebido).toEqual([{ id: 7, nome: 'Pipoca' }]);
  });

  it('vira lista vazia se o servidor falhar', () => {
    rede.expectOne('/api/pets?nome=pip').flush('ops', { status: 500, statusText: 'Erro' });
    expect(recebido).toEqual([]);
  });
});
```

| Comando | Faz |
| --- | --- |
| `expectOne(url)` | Exige **um** pedido. Zero ou dois, o teste falha |
| `flush(corpo, opções)` | Responde |
| `error(new ProgressEvent('error'))` | Imita a rede fora do ar |
| `verify()` | Falha se sobrou pedido sem conferir |

O último teste é o que mais vale. Derrubar um servidor de verdade para testar o erro dá trabalho, e aqui é uma linha.

## Com o interceptador junto

O [interceptador](/conceitos/interceptadores-no-angular) entra pela mesma configuração da aplicação. O dublê vai **depois**:

```ts token.spec.ts
import { HttpClient, HttpInterceptorFn, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

const comToken: HttpInterceptorFn = (pedido, seguir) =>
  seguir(pedido.clone({ setHeaders: { Authorization: 'Bearer abc' } }));

it('põe o token em todo pedido', () => {
  TestBed.configureTestingModule({
    providers: [provideHttpClient(withInterceptors([comToken])), provideHttpClientTesting()],
  });
  TestBed.inject(HttpClient).get('/api/agenda').subscribe();
  const { request } = TestBed.inject(HttpTestingController).expectOne('/api/agenda');
  expect(request.headers.get('Authorization')).toBe('Bearer abc');
});
```

## Com httpResource, num componente

O [`httpResource`](/conceitos/http-resource-no-angular) pede quando a tela se atualiza, e o `TestBed.tick()` provoca isso:

```ts total.spec.ts
import { httpResource } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

@Component({ template: `{{ pets.hasValue() ? pets.value().length + ' pets' : 'Buscando…' }}` })
class Total {
  readonly pets = httpResource<unknown[]>(() => '/api/pets');
}

it('mostra o total quando chega', async () => {
  TestBed.configureTestingModule({ providers: [provideHttpClientTesting()] });
  const fixture = TestBed.createComponent(Total);
  TestBed.tick();
  TestBed.inject(HttpTestingController).expectOne('/api/pets').flush([1, 2]);
  await fixture.whenStable();
  expect(fixture.nativeElement.textContent).toBe('2 pets');
});
```

> [!nao] `await fixture.whenStable()` **antes** do `flush`
>
> O teste trava até o tempo limite. O Angular está esperando a resposta, e a resposta está esperando você.

> [!atencao] Dublê ou MSW?
>
> Este dublê vale para quem usa `HttpClient`. O [MSW](/conceitos/simular-api-com-msw) responde a qualquer pedido, serve também ao navegador, e é bom quando vários testes usam a mesma API de mentira.
