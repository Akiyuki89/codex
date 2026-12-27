> [!definicao]
>
> **Interpolação** é colocar um valor no meio do texto, com **`{{ }}`**. O Angular calcula o que está dentro das chaves, escreve o resultado e **atualiza** quando o dado muda.

> [!analogia] A carta com lacunas
>
> “Prezada ______, sua consulta é no dia ______.” A clínica escreve a carta **uma vez**, com lacunas, e o computador preenche para cada cliente. O template é a carta. As chaves duplas são as lacunas.

```animacao
carta-com-lacunas-angular
```

## Preencher as lacunas

```ts lembrete.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-lembrete',
  template: `
    <p>Olá, {{ tutora() }}!</p>
    <p>{{ pet().nome }} tem {{ pet().idade }} anos.</p>
    <p>Ano que vem, terá {{ pet().idade + 1 }}.</p>
    <p>Telefone: {{ telefone() ?? 'não informado' }}</p>
  `,
})
export class Lembrete {
  protected readonly tutora = signal('Marina');
  protected readonly pet = signal({ nome: 'Pipoca', idade: 3 });
  protected readonly telefone = signal<string | null>(null);
}
```

A página mostra:

```text Tela
Olá, Marina!
Pipoca tem 3 anos.
Ano que vem, terá 4.
Telefone: não informado
```

Um [signal](/conceitos/signals-no-angular) se lê **chamando**: `tutora()`. Sem os parênteses, você pega a caixa, e não o que há dentro. O compilador avisa: `tutora is a function and should be invoked`.

## O que cabe nas chaves

Uma **expressão**: algo que tem valor.

| Funciona | Não funciona |
| --- | --- |
| `{{ preco() * 2 }}` | `{{ let x = 1 }}` |
| `{{ ativo() ? 'Sim' : 'Não' }}` | `{{ if (ativo()) … }}` |
| `{{ nome().toUpperCase() }}` | `{{ Math.max(1, 2) }}` |
| `` {{ `Olá, ${nome()}` }} `` | `{{ new Date() }}` |

O template só enxerga **os membros da classe**. Por isso `Math`, `console` e `Number` não existem ali. Precisa deles? Faça a conta na classe.

## Conta longa vai para a classe

```ts recibo.ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-recibo',
  template: `<p>Total com desconto: {{ total() }}</p>`,
})
export class Recibo {
  protected readonly consulta = signal(150);
  protected readonly vacinas = signal([80, 60]);

  protected readonly total = computed(() => {
    const soma = this.vacinas().reduce((s, v) => s + v, this.consulta());
    return soma >= 250 ? soma * 0.9 : soma;
  });
}
```

O [computed](/conceitos/computed-no-angular) dá nome à conta, guarda o resultado e pode ser testado sozinho. A tela mostra **261**.

## Quando não há valor

`null` e `undefined` viram texto vazio, sem erro. Mas pedir um campo **de dentro** de algo vazio quebra. Use a interrogação: `{{ pet()?.nome }}`.

> [!nao] Mostrar um objeto direto
>
> `{{ pet() }}` imprime `[object Object]`. Para espiar durante o desenvolvimento, use o pipe `json`: `{{ pet() | json }}`.

## HTML vindo de fora

Se o nome do pet for `<b>Rex</b>`, a tela mostra as letras `<b>Rex</b>`, e não um Rex em negrito. O Angular trata tudo como **texto**. É uma [proteção](/conceitos/seguranca-no-angular): se alguém cadastrar um código no lugar do nome, ele não roda.

> [!atencao] A função que roda demais
>
> Dá para chamar um método: `{{ calcular() }}`. Só que ele roda de novo **a cada conferência** da tela, mesmo sem nada ter mudado. Para um texto curto, tanto faz. Para uma conta pesada, `computed`.
