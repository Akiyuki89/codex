> [!definicao]
>
> O pacote **`@angular/core/rxjs-interop`** liga os dois mundos. **`toSignal`** lê um fluxo como se fosse um signal. **`toObservable`** faz o caminho contrário. Assim cada parte do código usa a ferramenta que combina com ela.

> [!analogia] O adaptador de tomada
>
> O aparelho é bom, e a energia também. Só o **encaixe** é diferente. Você não troca a fiação da casa: põe um adaptador na ponta. O `toSignal` e o `toObservable` são os adaptadores entre as duas tomadas.

```animacao
adaptador-de-tomada-angular
```

## De fluxo para signal

```ts relogio.ts
import { Component, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map, timer } from 'rxjs';

@Component({
  selector: 'app-relogio',
  template: `<p>{{ frase() }}</p>`,
})
export class Relogio {
  private readonly passos = toSignal(timer(0, 10).pipe(map((n) => n + 1)), { initialValue: 0 });
  protected readonly frase = computed(() => (this.passos() > 2 ? 'aberto' : 'abrindo'));
}
```

Depois da conversão, é um signal como outro qualquer: serve em `computed`, em `effect` e no template. Ele é **só de leitura**, porque quem manda é o fluxo.

## O valor antes do primeiro valor

Um signal sempre tem um valor. Um fluxo pode demorar. Há três respostas:

| Opção | Enquanto espera | Tipo |
| --- | --- | --- |
| Nenhuma | `undefined` | `T \| undefined` |
| `{ initialValue: [] }` | O que você deu | `T` |
| `{ requireSync: true }` | Não espera: o fluxo já tem valor | `T` |

O **`requireSync`** é para o [BehaviorSubject](/conceitos/subjects-no-angular), que responde na hora. Se o fluxo não responder, vem o erro `NG0601`.

## De signal para fluxo

```ts busca.ts
import { Component, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, map } from 'rxjs';

@Component({
  selector: 'app-busca',
  template: `
    <input #campo [value]="texto()" (input)="texto.set(campo.value)" />
    <p>Buscando por: {{ calmo() }}</p>
  `,
})
export class Busca {
  protected readonly texto = signal('');
  protected readonly calmo = toSignal(
    toObservable(this.texto).pipe(debounceTime(30), map((t) => t.trim())),
    { initialValue: '' },
  );
}
```

O signal guarda o que foi digitado. O fluxo faz o que ele sabe: **esperar**. E o resultado volta como signal para a tela.

> [!nao] Esperar todos os valores do `toObservable`
>
> Ele usa um [effect](/conceitos/effect-no-angular) por dentro. Três `set` seguidos entregam **só o último**. Se cada passo importa, use um [Subject](/conceitos/subjects-no-angular).

## Onde cada um brilha

| Pergunta | Ferramenta |
| --- | --- |
| Qual é o valor **agora**? | Signal |
| Um valor calculado de outros | `computed` |
| O que aconteceu, e **quando**? | RxJS |
| Esperar, juntar, tentar de novo, ordenar | RxJS |
| Buscar dados quando um filtro muda | [resource](/conceitos/resource-no-angular) |

> [!nao] Signals substituem o RxJS?
>
> Só onde ele era usado para **guardar estado**. Tempo e coordenação continuam sendo a casa do RxJS, e o Angular mantém os dois.

## Erro no fluxo

Se o fluxo der erro, o signal **guarda o erro** e o lança **em toda leitura**. Num template, isso quebra a tela. Trate com `catchError` antes de converter.

## A ponte do resource

O **`rxResource`** é o [resource](/conceitos/resource-no-angular) para quem já tem serviços que devolvem Observable: no lugar do `loader`, você passa `stream`, uma função que devolve o fluxo.

```ts ficha.ts
import { Component, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Pets } from './pets';

@Component({
  selector: 'app-ficha',
  template: `
    @if (pet.hasValue()) {
      <p>{{ pet.value().nome }}</p>
    } @else {
      <p>Carregando</p>
    }
  `,
})
export class Ficha {
  private readonly pets = inject(Pets);
  readonly id = input.required<number>();
  protected readonly pet = rxResource({
    params: () => this.id(),
    stream: ({ params: id }) => this.pets.buscar(id),
  });
}
```

> [!atencao] Converta uma vez, na borda
>
> Cada `toSignal` abre **uma assinatura**. Chame num campo da classe, guarde e reaproveite. Nunca dentro de um método que roda várias vezes.
