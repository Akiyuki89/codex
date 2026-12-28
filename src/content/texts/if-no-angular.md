> [!definicao]
>
> O **`@if`** é um **bloco** do template: o que está entre as chaves só vai para a página se a condição for verdadeira. Se ela deixar de valer, o pedaço é **removido**.

> [!analogia] O guarda-chuva
>
> Em dia de sol, o guarda-chuva não vai escondido debaixo do braço: ele **fica em casa**. Choveu, você o leva. Parou, ele volta para o suporte. O `@if` não esconde o elemento: ele o deixa fora da página.

```animacao
guarda-chuva-angular
```

## Os três ramos

```ts situacao-da-vacina.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-situacao-da-vacina',
  template: `
    @if (dias() < 0) {
      <p role="alert">Vacina vencida.</p>
    } @else if (dias() <= 7) {
      <p>Vence em {{ dias() }} dias.</p>
    } @else {
      <p>Em dia.</p>
    }
    <button type="button" (click)="dias.set(-1)">Simular atraso</button>
  `,
})
export class SituacaoDaVacina {
  protected readonly dias = signal(5);
}
```

As chaves fazem parte da escrita e o `@else` fica **colado** na chave que fecha. Não é preciso importar nada: o `@if` faz parte da linguagem do template.

## Guardar o resultado

Dados que chegam depois começam vazios. O `; as nome` testa **e** batiza:

```ts dados-do-tutor.ts
import { Component, signal } from '@angular/core';

interface Tutor {
  nome: string;
  cidade: string;
}

@Component({
  selector: 'app-dados-do-tutor',
  template: `
    @if (tutor(); as t) {
      <p>{{ t.nome }}, de {{ t.cidade }}</p>
    } @else {
      <p>Buscando o cadastro…</p>
    }
    <button type="button" (click)="tutor.set({ nome: 'Marina', cidade: 'Recife' })">Chegou</button>
  `,
})
export class DadosDoTutor {
  protected readonly tutor = signal<Tutor | null>(null);
}
```

Dentro do bloco, `t` é um `Tutor` garantido, sem interrogação e sem erro de tipo.

## Remover ou esconder?

| | `@if` | `[hidden]` ou classe |
| --- | --- | --- |
| O elemento | Sai da página | Fica, invisível |
| O que foi digitado dentro | Se perde | Continua lá |
| O [componente](/conceitos/ciclo-de-vida-no-angular) de dentro | É destruído e recriado | Continua vivo |
| Custo | Ao trocar | Sempre presente |

> [!sim] @if
>
> Quase sempre. O que não aparece não custa.

> [!sim] Esconder
>
> Uma aba que a pessoa abre e fecha toda hora, com um formulário meio preenchido.

## Cuidados

- **Zero é falso.** `@if (total())` não mostra nada quando o total é 0. Escreva `@if (total() !== null)`.
- **Lista vazia é verdadeira.** `@if (pets())` vale mesmo sem itens. Teste `pets().length > 0`, ou use o [@empty](/conceitos/for-e-track-no-angular).

> [!nao] Condição quilométrica
>
> `@if (pet() && !pet()!.inativo && usuario().perfil === 'vet')` pede um nome. Faça um `computed` chamado `podeAtender`.

> [!atencao] E o *ngIf?
>
> É a forma anterior, uma diretiva que pedia `CommonModule`. Está marcada como obsoleta desde a versão 20. Converta o projeto inteiro com `ng generate @angular/core:control-flow`. Veja a [sintaxe antiga](/conceitos/sintaxe-antiga-do-angular).
