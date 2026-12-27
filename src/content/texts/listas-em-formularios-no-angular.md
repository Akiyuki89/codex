> [!definicao]
>
> Muitos formulários têm linhas que **entram e saem**: vacinas, telefones, itens do pedido. Em Signal Forms, isso é só uma **lista dentro do signal**. Mudou a lista, mudaram os campos.

> [!analogia] Os vagões do trem
>
> O trem cresce quando você engata mais um vagão, e encolhe quando solta. A regra de segurança é **a mesma para todos**, e ninguém a reescreve a cada vagão. E soltar o do meio não bagunça a carga dos outros.

```animacao
vagoes-do-trem-angular
```

## Uma carteira de vacinas

```ts vacinas.ts
import { Component, signal } from '@angular/core';
import { FormField, applyEach, form, maxLength, minLength, required } from '@angular/forms/signals';

const nova = () => ({ nome: '', data: '' });

@Component({
  selector: 'app-vacinas',
  imports: [FormField],
  template: `
    @for (vacina of carteira.vacinas; track vacina; let i = $index) {
      <fieldset>
        <legend>Vacina {{ i + 1 }}</legend>
        <label>Nome <input [formField]="vacina.nome" /></label>
        <label>Data <input type="date" [formField]="vacina.data" /></label>
        <button type="button" (click)="tirar(i)">Remover</button>
      </fieldset>
    } @empty {
      <p>Nenhuma vacina ainda.</p>
    }
    <button type="button" (click)="acrescentar()">Mais uma vacina</button>
  `,
})
export class Vacinas {
  readonly dados = signal({ vacinas: [nova()] });

  readonly carteira = form(this.dados, (campo) => {
    minLength(campo.vacinas, 1, { message: 'Informe ao menos uma.' });
    maxLength(campo.vacinas, 20);
    applyEach(campo.vacinas, (vacina) => {
      required(vacina.nome, { message: 'Qual vacina?' });
      required(vacina.data, { message: 'Quando foi?' });
    });
  });

  protected acrescentar() {
    this.dados.update((d) => ({ ...d, vacinas: [...d.vacinas, nova()] }));
  }

  protected tirar(i: number) {
    this.dados.update((d) => ({ ...d, vacinas: d.vacinas.filter((_, j) => j !== i) }));
  }
}
```

Não há nada novo na hora de mexer: é a [mesma regra](/conceitos/signals-com-objetos-e-listas) de sempre, **entregar uma lista nova**.

## Três detalhes

**O `@for` anda pelos campos.** `carteira.vacinas` é uma lista de campos, e cada `vacina` tem `vacina.nome` e `vacina.data`.

**O `track` é o próprio campo.** O Angular dá uma identidade a cada linha, que **acompanha o item** quando a lista muda de ordem.

> [!nao] `track $index`
>
> Remova a primeira de três linhas, e o Angular pensa que saiu a **última**. O foco e o que estiver escrito dentro de um componente da linha ficam trocados.

**As regras se escrevem uma vez.** O **`applyEach`** aplica a função em todas as linhas, inclusive nas que ainda vão nascer.

## Regras da lista e da linha

| Regra | Onde cai o erro |
| --- | --- |
| `minLength(campo.vacinas, 1)` | Na lista: `carteira.vacinas().errors()` |
| `required(vacina.nome)` | Naquela linha: `vacina.nome().errors()` |

> [!nao] `required` numa lista
>
> Uma lista vazia conta como **preenchida**. Para exigir ao menos um item, use `minLength(…, 1)`.

## Comparar linhas entre si

Para achar vacinas repetidas, a regra precisa ver a lista inteira e apontar a linha culpada. É o trabalho do **`validateTree`**:

```ts sem-repetir.ts
import { Component, signal } from '@angular/core';
import { form, validateTree } from '@angular/forms/signals';

@Component({ selector: 'app-sem-repetir', template: `{{ f().errorSummary().length }}` })
export class SemRepetir {
  readonly dados = signal({ nomes: ['raiva', 'giárdia', 'raiva'] });

  readonly f = form(this.dados, (campo) => {
    validateTree(campo.nomes, ({ value, fieldTree }) =>
      value().flatMap((nome, i) =>
        nome && value().indexOf(nome) !== i
          ? [{ kind: 'repetida', message: 'Já está na lista.', fieldTree: fieldTree[i] }]
          : [],
      ),
    );
  });
}
```

O `fieldTree` de cada erro diz em **qual linha** ele aparece.

## Itens de tipos diferentes

Se cada linha pode ser de um tipo, como “exame” ou “consulta”, dê aos dois o **mesmo desenho** e um campo `tipo`. As regras de cada um entram com `applyWhen`, que só vale quando a condição é verdadeira.

> [!atencao] Formulário montado pelo servidor
>
> Dá para criar os campos a partir de um JSON. Antes, pergunte se vale: com dez telas parecidas compensa; com duas, o código fixo é mais curto e mais legível.
