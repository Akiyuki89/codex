> [!definicao]
>
> Numa busca ao vivo há dois problemas: **pedidos demais**, um por tecla, e **respostas fora de ordem**. O primeiro se resolve **esperando** a pessoa parar de digitar, técnica chamada *debounce*. O segundo, **cancelando** o pedido velho.

> [!analogia] O garçom paciente
>
> “Eu quero um suco de… laranja… não, de uva.” O garçom ruim corre à cozinha a cada palavra. O bom **espera você terminar de falar** e só então vai. Se você mudar de ideia no caminho, ele esquece o pedido anterior.

```animacao
garcom-paciente-angular
```

## Com signals

```ts busca.ts
import { httpResource } from '@angular/common/http';
import { Component, debounced, signal } from '@angular/core';

interface Pet {
  id: number;
  nome: string;
}

@Component({
  selector: 'app-busca',
  template: `
    <label for="q">Nome do pet</label>
    <input id="q" type="search" (input)="texto.set($event.target.value)" />

    @if (pets.error()) {
      <p role="alert">A busca falhou.</p>
    } @else {
      @for (pet of pets.value(); track pet.id) {
        <p>{{ pet.nome }}</p>
      }
    }
  `,
})
export class Busca {
  protected readonly texto = signal('');
  private readonly calmo = debounced(this.texto, 300);

  protected readonly pets = httpResource<Pet[]>(
    () => {
      const nome = this.calmo.value().trim();
      return nome.length < 2 ? undefined : { url: '/api/pets', params: { nome } };
    },
    { defaultValue: [] },
  );
}
```

São três decisões:

1. O `texto` muda **a cada tecla**, e o campo nunca trava.
2. O **`debounced`** só repassa o valor após 300 ms de silêncio.
3. Com menos de duas letras, devolve `undefined`, e nada é buscado.

O cancelamento vem de brinde: o [httpResource](/conceitos/http-resource-no-angular) descarta o pedido em andamento quando o endereço muda.

> [!nao] `debounced` é experimental
>
> Na versão 22 ele ainda pode mudar entre versões menores. Se isso preocupa o seu projeto, use a forma com RxJS.

## Com RxJS

```ts busca-rxjs.ts
import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, distinctUntilChanged, of, switchMap } from 'rxjs';

@Component({
  selector: 'app-busca-rxjs',
  template: `
    <input aria-label="Nome do pet" (input)="texto.set($event.target.value)" />
    @for (nome of nomes(); track nome) {
      <p>{{ nome }}</p>
    }
  `,
})
export class BuscaRxjs {
  private readonly http = inject(HttpClient);
  protected readonly texto = signal('');

  protected readonly nomes = toSignal(
    toObservable(this.texto).pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap((nome) =>
        nome
          ? this.http.get<string[]>('/api/nomes', { params: { nome } }).pipe(catchError(() => of([])))
          : of([]),
      ),
    ),
    { initialValue: [] },
  );
}
```

O [switchMap](/conceitos/switchmap-e-companhia) cancela a busca velha. O `catchError` fica **dentro** dele: do lado de fora, um único erro encerraria a busca para sempre.

## Por que cancelar importa

Digitou “gat”, e o servidor demorou. Digitou “gato”, e respondeu rápido. Sem cancelamento, a resposta de “gat” chega **depois** e cobre a certa. Essa é a **corrida de requisições**, um defeito que quase nunca aparece no computador de quem programa.

## Detalhes que a pessoa sente

> [!sim] Mostrar que está buscando
>
> Um aviso discreto, com `pets.isLoading()`.

> [!sim] Dizer quando não achou nada
>
> “Nenhum pet com esse nome” é diferente de uma tela vazia.

> [!nao] Travar o campo durante a busca
>
> A pessoa perde o que estava digitando.

> [!nao] Esperar um segundo inteiro
>
> A tela parece quebrada. Comece por 300 ms e ajuste.

> [!atencao] A busca no endereço
>
> Guardar o texto na URL deixa a pessoa voltar, recarregar e compartilhar. Veja [filtros na URL](/conceitos/filtros-na-url-com-angular).
