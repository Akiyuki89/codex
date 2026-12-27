> [!definicao]
>
> O **`HttpClient`** é o serviço do Angular que **conversa com o servidor**. Você diz o endereço, ele faz a chamada [HTTP](/conceitos/http), transforma o JSON em objeto e devolve um [Observable](/conceitos/observables-no-angular) com a resposta.

> [!analogia] O mensageiro de moto
>
> Você escreve o pedido, e o mensageiro vai até o outro prédio e volta com o pacote. Enquanto ele está na rua, **seu trabalho não para**. Mas atenção: anotar o pedido não basta. Ele só sai quando você diz **“pode ir”**, e esse é o `subscribe`.

```animacao
mensageiro-de-moto-angular
```

## Um serviço por assunto

```ts pets.ts
import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';

export interface Pet {
  id: number;
  nome: string;
  especie: 'gato' | 'cachorro';
}

@Service()
export class Pets {
  private readonly http = inject(HttpClient);

  listar(especie?: Pet['especie']) {
    return this.http.get<Pet[]>('/api/pets', { params: especie ? { especie } : {} });
  }

  buscar(id: number) {
    return this.http.get<Pet>(`/api/pets/${id}`);
  }
}
```

Desde a versão 21, o `HttpClient` funciona **sem configurar nada**. Os componentes chamam `pets.listar()` e nem sabem o endereço. Se ele mudar, muda num arquivo só.

O **`params`** monta a parte depois do `?`, já com espaços e acentos convertidos: `/api/pets?especie=gato`.

## Mostrar na tela

```ts lista-de-pets.ts
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Pets } from './pets';

@Component({
  selector: 'app-lista-de-pets',
  template: `
    @for (pet of lista(); track pet.id) {
      <p>{{ pet.nome }}</p>
    } @empty {
      <p>Nenhum pet por aqui.</p>
    }
  `,
})
export class ListaDePets {
  private readonly pets = inject(Pets);
  protected readonly lista = toSignal(this.pets.listar(), { initialValue: [] });
}
```

O [toSignal](/conceitos/rxjs-com-signals-no-angular) assina e cancela sozinho. Mas repare num defeito: enquanto carrega, a tela diz “Nenhum pet”. Para ter carregando e erro de graça, o [httpResource](/conceitos/http-resource-no-angular) é um caminho melhor nas **leituras**.

## O tipo é uma promessa

`get<Pet[]>` **não confere** a resposta. Ele só diz ao TypeScript: “confie em mim, vem uma lista de pets”. Se o servidor mandar outra coisa, o erro aparece longe dali, na hora de usar.

> [!nao] Confiar em API que não é sua
>
> Confira a resposta com uma biblioteca de validação, como o Zod. O `httpResource` tem a opção `parse` para isso.

## Outros formatos

| Preciso de | Opção |
| --- | --- |
| Texto puro | `{ responseType: 'text' }` |
| Um arquivo | `{ responseType: 'blob' }` |
| O status e os cabeçalhos | `{ observe: 'response' }` |
| O andamento do download | `{ observe: 'events', reportDownloadProgress: true }` |
| Desistir depois de um tempo | `{ timeout: 5000 }` |

## Configurar

Quando precisar de [interceptadores](/conceitos/interceptadores-no-angular) ou outra opção, ponha **`provideHttpClient()`** no `app.config.ts`:

```ts app.config.ts
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig } from '@angular/core';

export const appConfig: ApplicationConfig = {
  providers: [provideHttpClient(withInterceptors([]))],
};
```

Por baixo, ele usa o **`fetch`** do navegador. O `fetch` não informa o andamento de um **envio**: para uma barra de upload, acrescente `withXhr()`.

## Em desenvolvimento, a API mora em outra porta

A tela roda em `localhost:4200`, e a API, em outra porta. O navegador bloqueia conversas entre endereços diferentes, regra chamada **CORS**. O `ng serve` resolve com um **proxy**, que repassa os pedidos:

```json proxy.conf.json
{
  "/api": { "target": "http://localhost:8080", "secure": false }
}
```

Rode com `ng serve --proxy-config proxy.conf.json`. Vale só no seu computador: em produção, quem faz isso é o servidor web.

> [!atencao] Sumiu a requisição?
>
> Abra a aba Rede do navegador. Se ela nem aparece ali, faltou assinar. Se aparece duas vezes, há duas assinaturas.
