> [!definicao]
>
> Nos **formulários reativos**, você monta o formulário como um **objeto na classe**: um `FormGroup` com vários `FormControl`. O HTML só se liga a ele pelos nomes. É o sistema que você mais vai encontrar em projetos existentes.

> [!analogia] O painel do avião
>
> Cada mostrador do painel é um instrumento separado: altitude, velocidade, combustível. O piloto monta o painel **antes** de voar e lê tudo por ele, sem olhar para a asa. O `FormGroup` é o painel; cada `FormControl` é um mostrador.

```animacao
painel-do-aviao-angular
```

## Montar

```ts cadastro.ts
import { Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-cadastro',
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="ficha" (ngSubmit)="salvar()">
      <label>Nome <input formControlName="nome" /></label>
      @let nome = ficha.controls.nome;
      @if (nome.touched && nome.hasError('required')) {
        <p role="alert">Diga o nome do pet.</p>
      }
      <div formGroupName="tutora">
        <label>E-mail <input type="email" formControlName="email" /></label>
      </div>
      <button type="submit">Salvar</button>
    </form>
  `,
})
export class Cadastro {
  private readonly monta = inject(NonNullableFormBuilder);

  readonly ficha = this.monta.group({
    nome: ['', [Validators.required, Validators.minLength(2)]],
    tutora: this.monta.group({ email: ['', Validators.email] }),
  });

  readonly enviados: { nome: string; tutora: { email: string } }[] = [];

  protected salvar() {
    if (this.ficha.invalid) {
      this.ficha.markAllAsTouched();
      return;
    }
    this.enviados.push(this.ficha.getRawValue());
    this.ficha.reset();
  }
}
```

O **`NonNullableFormBuilder`** é o atalho para montar. Com ele, `reset()` volta ao valor inicial; com o `FormBuilder` comum, volta para **`null`**, e todos os tipos ganham um `| null`.

| No HTML | Liga a |
| --- | --- |
| `[formGroup]` | O objeto inteiro |
| `formControlName` | Um campo, pelo nome |
| `formGroupName` | Um grupo dentro do outro |
| `[formControl]` | Um campo solto |

## Ler e mudar

| Ação | Código |
| --- | --- |
| Ler um campo | `ficha.controls.nome.value` |
| Ler tudo, até os desligados | `ficha.getRawValue()` |
| Mudar todos os campos | `ficha.setValue({ … })` |
| Mudar alguns | `ficha.patchValue({ nome: 'Mingau' })` |
| Desligar | `ficha.controls.nome.disable()` |

> [!nao] `ficha.value` sem um campo
>
> Campos **desligados** ficam de fora do `value`. Para enviar tudo, use `getRawValue()`.

## A sua regra

Um validador recebe o controle e devolve `null` ou um objeto com o erro. Pôr a regra no **grupo** permite comparar dois campos:

```ts datas.ts
import { AbstractControl, FormControl, FormGroup, ValidationErrors } from '@angular/forms';

export function altaDepois(grupo: AbstractControl): ValidationErrors | null {
  const { entrada, saida } = grupo.value;
  return saida && saida < entrada ? { altaAntes: true } : null;
}

export const internacao = new FormGroup(
  {
    entrada: new FormControl('2026-12-27', { nonNullable: true }),
    saida: new FormControl('2026-12-20', { nonNullable: true }),
  },
  { validators: altaDepois },
);
```

## Listas

```ts telefones.ts
import { FormArray, FormControl } from '@angular/forms';

export const telefones = new FormArray([new FormControl('', { nonNullable: true })]);

export function maisUm() {
  telefones.push(new FormControl('', { nonNullable: true }));
}
```

No HTML, use `formArrayName` e um `@for` em `telefones.controls`, com `[formControlName]="$index"`.

## Reagir a mudanças

`valueChanges` é um [Observable](/conceitos/observables-no-angular). Para usá-lo na tela, converta com [toSignal](/conceitos/rxjs-com-signals-no-angular). E isso não é detalhe:

> [!nao] Mudar pelo código e a tela não atualizar
>
> Um controle **não é um signal**. Sem o Zone.js, `ficha.patchValue()` dentro de um `setTimeout` muda o campo, mas não avisa um `{{ ficha.value.nome }}` do template. Leia por um signal, ou chame `markForCheck()`.

## Vale aprender?

> [!sim] Vai trabalhar num projeto que já existe
>
> Quase certo que ele usa isto.

> [!sim] Migrar aos poucos
>
> Signal Forms tem uma ponte, `compatForm`, que aceita um `FormControl` no meio dos dados. As duas formas convivem na mesma tela.

> [!nao] Projeto novo na versão 22
>
> Prefira [Signal Forms](/conceitos/signal-forms): menos peças e tipos sem esforço.

> [!atencao] Código sem tipos
>
> `UntypedFormGroup` e `UntypedFormControl` são sinal de migração antiga, de antes da versão 14. Troque aos poucos pelos nomes sem `Untyped`, e os erros escondidos aparecem.
