> [!definicao]
>
> Um **Observable** é um **fluxo**: uma fonte que entrega valores **ao longo do tempo**. Ele vem do **RxJS**, a biblioteca que o Angular usa em HTTP, rotas e formulários. Para receber os valores, você **assina** com `subscribe`.

> [!analogia] A assinatura de jornal
>
> A editora só entrega na sua casa **depois que você assina**. Chega um exemplar hoje, outro amanhã. Um dia o jornal pode **encerrar**, ou você **cancela** e para de receber. O Observable é a editora; o `subscribe` é a assinatura.

```animacao
assinatura-de-jornal-angular
```

## O primeiro fluxo

```ts primeiro.ts
import { of } from 'rxjs';

const pets$ = of('Pipoca', 'Mingau', 'Farofa');

console.log('antes');
pets$.subscribe((nome) => console.log(nome));
console.log('depois');
```

```text Console
antes
Pipoca
Mingau
Farofa
depois
```

O `of` cria um fluxo com valores prontos. O **`$`** no fim do nome é um costume: “isto é um fluxo, e não um valor”.

## Sem assinatura, nada roda

```ts sob-demanda.ts
import { Observable } from 'rxjs';

const exame$ = new Observable<string>((assinante) => {
  console.log('coletando sangue');
  assinante.next('resultado: normal');
  assinante.complete();
});

console.log('fluxo criado');
exame$.subscribe((r) => console.log(r));
exame$.subscribe((r) => console.log(r));
```

```text Console
fluxo criado
coletando sangue
resultado: normal
coletando sangue
resultado: normal
```

Duas surpresas numa só. Primeiro: criar o fluxo **não fez nada**. Segundo: cada assinatura **repetiu o trabalho**. É por isso que uma chamada HTTP sem `subscribe` não sai do lugar, e com dois `subscribe` sai duas vezes.

## Os três avisos

```ts avisos.ts
import { Observable } from 'rxjs';

const balanca$ = new Observable<number>((assinante) => {
  assinante.next(12);
  assinante.error(new Error('sem bateria'));
  assinante.next(13);
});

balanca$.subscribe({
  next: (peso) => console.log('peso', peso),
  error: (e: Error) => console.log('erro:', e.message),
  complete: () => console.log('fim'),
});
```

```text Console
peso 12
erro: sem bateria
```

| Aviso | Quando vem | Quantas vezes |
| --- | --- | --- |
| `next` | Chegou um valor | Muitas |
| `error` | Deu errado, e o fluxo acabou | Uma, no máximo |
| `complete` | Acabou bem | Uma, no máximo |

Depois de um `error` ou `complete`, **não vem mais nada**: o 13 se perdeu.

## Observable ou Promise?

| | [Promise](/conceitos/promises) | Observable |
| --- | --- | --- |
| Quantos valores | Um | Zero, um ou muitos |
| Quando começa | Ao ser criada | Ao ser assinado |
| Cancelar | Não | Sim, com `unsubscribe` |
| Combinar no tempo | Pouco | É a especialidade dele |

`firstValueFrom(pets$)` transforma o primeiro valor em Promise, para usar com `await`.

## Preciso aprender RxJS?

Menos do que se precisava. Com os [signals](/conceitos/signals-no-angular), o estado da tela dispensa RxJS, e há projetos novos que mal o usam.

> [!sim] Acontecimentos no tempo
>
> Esperar a pessoa parar de digitar, juntar várias fontes, reconectar um canal ao vivo.

> [!sim] Peças do Angular que devolvem fluxo
>
> O [HttpClient](/conceitos/httpclient-no-angular) e os eventos do roteador.

> [!nao] Um valor que a tela mostra
>
> Um signal é mais curto e não pede assinatura nem cancelamento.

> [!atencao] Esquecer de assinar
>
> “Chamei o método e nada aconteceu” quase sempre é isto. O método devolveu o fluxo, e ninguém assinou.
