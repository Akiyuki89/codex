> [!definicao]
>
> Às vezes cada valor do fluxo dispara **outro fluxo**: digitou, busca no servidor. Quatro operadores fazem isso. Eles diferem numa pergunta só: **o que fazer se chegar um pedido novo antes de o anterior terminar?**

> [!analogia] O atendente de telefone
>
> Toca uma segunda ligação no meio da primeira. Um atendente **desliga** a primeira e atende a nova. Outro põe na **fila**. Outro atende **todas ao mesmo tempo**. E outro **não atende** enquanto está ocupado. São o `switchMap`, o `concatMap`, o `mergeMap` e o `exhaustMap`.

```animacao
atendente-de-telefone-angular
```

## O problema

```ts aninhado.ts
import { delay, of } from 'rxjs';

const buscar = (texto: string) => of(`resultado de ${texto}`).pipe(delay(20));

of('gato').subscribe((texto) => {
  buscar(texto).subscribe((r) => console.log(r));
});
```

```text Console
resultado de gato
```

Um `subscribe` dentro do outro funciona no caso feliz. Mas o de fora não consegue cancelar o de dentro, e com dois pedidos as respostas podem chegar **trocadas**.

## Os quatro lado a lado

Três cliques seguidos, e cada tarefa demora 20 ms:

```ts quatro.ts
import { concatMap, delay, exhaustMap, from, mergeMap, of, switchMap } from 'rxjs';

const cliques$ = from([1, 2, 3]);
const tarefa = (n: number) => of(n).pipe(delay(20));

cliques$.pipe(switchMap(tarefa)).subscribe((n) => console.log('switchMap', n));
cliques$.pipe(exhaustMap(tarefa)).subscribe((n) => console.log('exhaustMap', n));
cliques$.pipe(mergeMap(tarefa)).subscribe((n) => console.log('mergeMap', n));
cliques$.pipe(concatMap(tarefa)).subscribe((n) => console.log('concatMap', n));
```

```text Console
switchMap 3
exhaustMap 1
mergeMap 1
mergeMap 2
mergeMap 3
concatMap 1
concatMap 2
concatMap 3
```

O `mergeMap` e o `concatMap` entregam tudo. A diferença é o tempo: um roda os três **juntos**, e o outro, **um por vez**.

## Qual escolher

| Operador | O pedido novo | Use para |
| --- | --- | --- |
| `switchMap` | Cancela o anterior | Busca, trocar de página |
| `concatMap` | Espera a vez | Salvar na ordem |
| `mergeMap` | Roda junto | Enviar várias fotos |
| `exhaustMap` | É ignorado | Botão de pagar, entrar |

O `mergeMap` aceita um limite: `mergeMap(enviar, 3)` manda no máximo três por vez.

> [!nao] `switchMap` para salvar
>
> Cancelar no navegador **não desfaz** no servidor. O primeiro pagamento pode já ter sido registrado, e você nem vê a resposta. Para gravar, `concatMap` ou `exhaustMap`.

## Num componente

```ts salvar-ficha.ts
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, exhaustMap } from 'rxjs';
import { Fichas } from './fichas';

@Component({
  selector: 'app-salvar-ficha',
  template: `
    <button (click)="clique$.next()">Salvar</button>
    <p>Gravações: {{ gravacoes() }}</p>
  `,
})
export class SalvarFicha {
  private readonly fichas = inject(Fichas);
  protected readonly clique$ = new Subject<void>();
  protected readonly gravacoes = signal(0);

  constructor() {
    this.clique$
      .pipe(exhaustMap(() => this.fichas.salvar()), takeUntilDestroyed())
      .subscribe((total) => this.gravacoes.set(total));
  }
}
```

```ts fichas.ts
import { Service } from '@angular/core';
import { defer, delay, of } from 'rxjs';

@Service()
export class Fichas {
  private total = 0;

  salvar() {
    return defer(() => of(++this.total)).pipe(delay(20));
  }
}
```

Clique cinco vezes com pressa: grava **uma**. O `takeUntilDestroyed` encerra tudo quando o componente sai, assunto do [próximo artigo](/conceitos/inscricoes-no-angular).

> [!nao] Erro no fluxo de dentro
>
> Ele derruba o de fora, e os próximos cliques param de funcionar. Trate com `catchError` **dentro** do operador, junto da chamada.

> [!atencao] E com signals?
>
> O [resource](/conceitos/resource-no-angular) já se comporta como um `switchMap`: mudou o parâmetro, cancela o pedido velho. Para buscar dados, muitas vezes ele basta.
