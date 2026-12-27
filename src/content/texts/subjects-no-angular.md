> [!definicao]
>
> Um **Subject** é um Observable com **microfone**: você chama `next(valor)`, e **todos** os assinantes recebem. Os Observables comuns têm a fonte por dentro; no Subject, a fonte é **o seu código**.

> [!analogia] A rádio comunitária
>
> O locutor fala uma vez, e quem está sintonizado ouve. Ligou o rádio depois? **Perdeu** o aviso. Algumas rádios repetem a última notícia para quem chega: esse é o BehaviorSubject.

```animacao
radio-comunitaria-angular
```

## Falar para todos

```ts radio.ts
import { Subject } from 'rxjs';

const chamada$ = new Subject<string>();

chamada$.next('Farofa');
chamada$.subscribe((pet) => console.log('painel:', pet));
chamada$.subscribe((pet) => console.log('celular:', pet));
chamada$.next('Pipoca');
```

```text Console
painel: Pipoca
celular: Pipoca
```

A Farofa se perdeu: ninguém estava ouvindo. E os dois assinantes receberam **a mesma** transmissão, diferente do Observable comum, que repete o trabalho para cada um.

## Quem chega atrasado

```ts atrasados.ts
import { BehaviorSubject, ReplaySubject, Subject } from 'rxjs';

const comum = new Subject<number>();
const ultimo = new BehaviorSubject(0);
const historico = new ReplaySubject<number>(2);

for (const senha of [1, 2, 3]) {
  comum.next(senha);
  ultimo.next(senha);
  historico.next(senha);
}

comum.subscribe((n) => console.log('Subject', n));
ultimo.subscribe((n) => console.log('BehaviorSubject', n));
historico.subscribe((n) => console.log('ReplaySubject', n));
```

```text Console
BehaviorSubject 3
ReplaySubject 2
ReplaySubject 3
```

| Tipo | Quem chega depois recebe | Pede valor inicial |
| --- | --- | --- |
| `Subject` | Nada | Não |
| `BehaviorSubject` | O último | Sim |
| `ReplaySubject(n)` | Os `n` últimos | Não |

## Num serviço

O microfone fica guardado, e para fora vai só o rádio:

```ts chamadas.ts
import { Service } from '@angular/core';
import { Subject } from 'rxjs';

@Service()
export class Chamadas {
  private readonly _chamada$ = new Subject<string>();
  readonly chamada$ = this._chamada$.asObservable();

  chamar(pet: string) {
    this._chamada$.next(pet);
  }
}
```

O **`asObservable()`** devolve o fluxo sem o `next`. Nenhum componente consegue falar no lugar da recepção.

## Subject ou signal?

Por anos, o `BehaviorSubject` num serviço foi **o** jeito de guardar estado no Angular. Você verá isso em muito projeto. Hoje:

| Situação | Use |
| --- | --- |
| Um valor que a tela mostra | [signal](/conceitos/signals-no-angular) |
| Um acontecimento: “chamaram”, “salvou” | `Subject` |
| Um acontecimento de filho para pai | [output](/conceitos/output-no-angular) |

A diferença é de natureza. Um **estado** sempre tem um valor agora. Um **acontecimento** passa, e perguntar “qual é o clique agora?” não faz sentido.

> [!nao] Signal para acontecimento
>
> Se dois avisos chegam no mesmo instante, o signal só mostra o último. Num `Subject`, os dois passam.

> [!nao] Falar depois de um erro
>
> `subject.error()` encerra a rádio para sempre. Os próximos `next` são ignorados, sem aviso.

> [!atencao] Dividir uma busca
>
> Quando vários lugares assinam a mesma chamada HTTP, `shareReplay({ bufferSize: 1, refCount: true })` põe um ReplaySubject no meio: uma ida ao servidor serve a todos.
