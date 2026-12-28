> [!definicao]
>
> Um **signal** é um valor guardado numa **caixa que avisa**. Quem lê a caixa fica registrado. Quando o valor muda, o Angular sabe exatamente quais partes da tela precisam ser refeitas.

> [!analogia] O painel do aeroporto
>
> O voo mudou de portão. Ninguém sai procurando os passageiros um por um: a informação muda **no painel**, e quem está olhando vê. Se alguém anotasse o portão num papel, o papel ficaria errado sem aviso. O signal é o painel. Uma variável comum é o papel.

```animacao
painel-do-aeroporto-angular
```

## Criar, ler e trocar

```ts fila.ts
import { signal } from '@angular/core';

const naFila = signal(3);

console.log(naFila());
naFila.set(5);
naFila.update((n) => n + 1);
console.log(naFila());
```

```text Saída
3
6
```

| Você quer | Escreva |
| --- | --- |
| Ler | `naFila()` |
| Trocar por outro valor | `naFila.set(5)` |
| Calcular a partir do atual | `naFila.update((n) => n + 1)` |

A constante guarda a **caixa**, que nunca é trocada. O que muda é o conteúdo.

## Na tela

```ts sala-de-espera.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-sala-de-espera',
  template: `
    <p>{{ naFila() }} na fila</p>
    <button type="button" (click)="chegou()">Chegou mais um</button>
  `,
})
export class SalaDeEspera {
  protected readonly naFila = signal(0);

  protected chegou() {
    this.naFila.update((n) => n + 1);
  }
}
```

O template **leu** `naFila()`. A partir daí, o Angular sabe que este texto depende dessa caixa. Mudou a caixa, ele atualiza o texto.

## E uma propriedade comum?

```ts relogio-parado.ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-relogio-parado',
  template: `<p>{{ segundos }} segundos</p>`,
})
export class RelogioParado {
  protected segundos = 0;

  constructor() {
    setInterval(() => this.segundos++, 1000);
  }
}
```

A tela fica em **0 segundos**. O número cresce, mas ninguém avisou o Angular. Troque por `signal(0)` e `this.segundos.update((s) => s + 1)`, e o relógio anda.

> [!sim] Signal
>
> Tudo o que muda enquanto a página está aberta e aparece nela.

> [!nao] Signal em tudo
>
> Um texto fixo, uma configuração ou uma função ficam bem como `readonly` comum.

## O tipo

O TypeScript deduz pelo valor inicial. Quando ele não conta a história toda, diga:

```ts tipos.ts
import { signal } from '@angular/core';

interface Pet {
  id: number;
  nome: string;
}

export const pets = signal<Pet[]>([]);
export const escolhido = signal<Pet | null>(null);
export const carregando = signal(false);
```

## Mostrar sem deixar mexer

Quando outra parte do sistema pode ler, mas não trocar, entregue uma versão **só de leitura**:

```ts plantao.ts
import { Service, signal } from '@angular/core';

@Service()
export class Plantao {
  private readonly veterinaria = signal('Dra. Lia');
  readonly atual = this.veterinaria.asReadonly();

  trocar(nome: string) {
    this.veterinaria.set(nome);
  }
}
```

Quem usa o `Plantao` lê `atual()`, mas não encontra `set` nele. A troca passa sempre por `trocar`.

> [!atencao] Esqueceu os parênteses
>
> `@if (carregando)` pergunta se a **caixa** existe, e ela existe sempre. O compilador costuma avisar: `carregando is a function and should be invoked`. Leia os avisos da montagem, e não só os erros.
