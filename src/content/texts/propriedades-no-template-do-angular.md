> [!definicao]
>
> Os **colchetes** ligam uma **propriedade** de um elemento ao resultado de uma expressão: **`[disabled]="salvando()"`**. Quando o dado muda, a propriedade muda junto. O nome em inglês é *property binding*.

> [!analogia] A mesa de som
>
> Cada botão da mesa está **ligado por um cabo** a uma caixa. Girou o botão, o volume muda. Um botão desenhado a caneta no painel é bonito, mas não está ligado a nada. Os colchetes são o cabo. Sem eles, o que você escreveu é só o desenho.

```animacao
mesa-de-som-angular
```

## Com e sem colchetes

```ts foto-do-pet.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-foto-do-pet',
  template: `
    <img [src]="foto()" [alt]="'Foto de ' + nome()" width="200" height="200" />
    <button type="button" [disabled]="salvando()">Trocar a foto</button>
  `,
})
export class FotoDoPet {
  protected readonly nome = signal('Pipoca');
  protected readonly foto = signal('/pets/pipoca.jpg');
  protected readonly salvando = signal(true);
}
```

- **`width="200"`** não tem colchetes: é o texto `200`, fixo.
- **`[src]="foto()"`** tem: o Angular calcula `foto()` e usa o resultado.
- **`'Foto de ' + nome()`** mostra que cabe qualquer expressão. Texto fixo lá dentro pede **aspas simples**.

O erro clássico é esquecer os colchetes. `src="foto()"` procura uma imagem cujo endereço são as letras `foto()`.

## Verdadeiro e falso

No HTML, `disabled="false"` **desabilita** o botão: a mera presença do atributo já vale. Os colchetes resolvem, porque ligam a **propriedade**, que aceita um booleano de verdade:

| Você escreve | O botão fica |
| --- | --- |
| `<button disabled="false">` | Desabilitado |
| `<button [disabled]="false">` | Habilitado |

## Propriedade não é atributo

O **atributo** está escrito no HTML. A **propriedade** pertence ao objeto que o navegador cria a partir dele. Quase sempre têm o mesmo nome, mas nem tudo existe dos dois lados. Quando só há o atributo, use **`attr.`**:

```ts tabela-de-vacinas.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-tabela-de-vacinas',
  template: `
    <table>
      <tr>
        <th [attr.colspan]="colunas()" scope="colgroup">Vacinas</th>
      </tr>
    </table>
    <button type="button" [attr.data-pet]="petId()" [aria-label]="'Vacinar ' + nome()">+</button>
  `,
})
export class TabelaDeVacinas {
  protected readonly colunas = signal(3);
  protected readonly petId = signal<number | null>(null);
  protected readonly nome = signal('Mingau');
}
```

Se o valor for `null` ou `undefined`, o atributo é **removido**. No exemplo, `data-pet` nem aparece no HTML. Os atributos `aria-` dispensam o prefixo.

## Interpolação ou colchetes?

`alt="Foto de {{ nome() }}"` e `[alt]="'Foto de ' + nome()"` fazem o mesmo. Use as chaves quando o valor é um **texto com um pedaço variável**, e os colchetes em todo o resto.

> [!sim] Colchetes
>
> Booleanos, números, listas, objetos e endereços inteiros.

> [!nao] Os dois juntos
>
> `[src]="{{ foto() }}"` não monta. Escolha um.

## Em componentes seus

A mesma escrita passa dados para os **seus** componentes: `<app-cartao-pet [idade]="3" />`. Lá, o nome entre colchetes é uma [entrada](/conceitos/input-no-angular) que você declarou.

> [!atencao] Um nome errado não passa
>
> `[desabilitado]="true"` nem monta: `Can't bind to 'desabilitado' since it isn't a known property of 'button'`. Já `[attr.qualquer-coisa]` passa sempre, porque o Angular não tem como conferir. É mais um motivo para deixar o `attr.` só para quando for preciso.
