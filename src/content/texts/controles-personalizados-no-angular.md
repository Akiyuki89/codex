> [!definicao]
>
> Um **controle próprio** é um componente seu que funciona como um `<input>`: aceita `[formField]`, participa da validação e pode ser desligado. Basta ele ter um [model](/conceitos/model-no-angular) chamado **`value`**.

> [!analogia] O joystick compatível
>
> Existe joystick em forma de volante, de guitarra e de pistola. O videogame não se importa com o formato: ele só exige que o **encaixe** seja o certo. O encaixe aqui é o `value`; por dentro, você faz o campo como quiser.

```animacao
joystick-compativel-angular
```

## Uma nota de um a cinco

```ts nota.ts
import { Component, input, model, output } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';

@Component({
  selector: 'app-nota',
  template: `
    @for (n of [1, 2, 3, 4, 5]; track n) {
      <button
        type="button"
        role="radio"
        [attr.aria-checked]="value() === n"
        [disabled]="disabled()"
        (click)="value.set(n)"
        (blur)="touch.emit()"
      >
        {{ n }}
      </button>
    }
  `,
  host: { role: 'radiogroup', '[class.com-erro]': 'invalid() && touched()' },
})
export class Nota implements FormValueControl<number> {
  readonly value = model(0);
  readonly disabled = input(false);
  readonly invalid = input(false);
  readonly touched = input(false);
  readonly touch = output<void>();
}
```

O único obrigatório é o `value`. O resto são **entradas que o formulário preenche sozinho**, pelo nome, se elas existirem.

```ts avaliacao.ts
import { Component, signal } from '@angular/core';
import { FormField, form, min } from '@angular/forms/signals';
import { Nota } from './nota';

@Component({
  selector: 'app-avaliacao',
  imports: [FormField, Nota],
  template: `
    <app-nota aria-label="Atendimento" [formField]="f.nota" />
    <p>{{ f().valid() ? 'Obrigada!' : 'Dê uma nota.' }}</p>
  `,
})
export class Avaliacao {
  protected readonly dados = signal({ nota: 0 });
  protected readonly f = form(this.dados, (campo) => {
    min(campo.nota, 1);
  });
}
```

Para o formulário, `<app-nota>` e `<input>` são **a mesma coisa**.

## Quais entradas existem

| Nome | O formulário informa |
| --- | --- |
| `disabled`, `readonly`, `hidden` | Se o campo está disponível |
| `invalid`, `errors`, `pending` | Como está a validação |
| `touched`, `dirty` | O que a pessoa já fez |
| `required`, `min`, `max`, `minLength`, `maxLength` | Os limites das regras |
| `name` | O nome gerado para o campo |

Declare só as que for usar. O **`touch`** é o contrário: uma saída com a qual **você avisa** que a pessoa saiu do campo. Sem ela, `touched()` nunca fica verdadeiro, e a mensagem de erro não aparece.

O `implements FormValueControl<number>` não faz nada em execução. Ele só pede ao TypeScript que confira nomes e tipos.

## Liga e desliga

Se o campo é um interruptor, troque `value` por **`checked`**, e a interface por `FormCheckboxControl`:

```ts interruptor.ts
import { Component, model } from '@angular/core';
import { FormCheckboxControl } from '@angular/forms/signals';

@Component({
  selector: 'button[appInterruptor]',
  template: `{{ checked() ? 'Ligado' : 'Desligado' }}`,
  host: {
    type: 'button',
    role: 'switch',
    '[attr.aria-checked]': 'checked()',
    '(click)': 'checked.set(!checked())',
  },
})
export class Interruptor implements FormCheckboxControl {
  readonly checked = model(false);
}
```

> [!nao] Ter `value` e `checked` no mesmo componente
>
> O Angular não saberia qual encaixe usar. É um ou outro.

## Antes de criar

> [!sim] Algo que o HTML não tem
>
> Estrelas, seletor de cor, campo com máscara, editor de texto.

> [!nao] Só mudar a aparência
>
> Um `<input>` com CSS mantém teclado, preenchimento automático e leitor de tela funcionando. Ao criar o seu, tudo isso vira trabalho **seu**. Muitas peças difíceis já estão prontas no [Angular Aria](/conceitos/angular-aria).

## O jeito antigo

Em projetos existentes, o papel é do **`ControlValueAccessor`**: uma classe com `writeValue`, `registerOnChange`, `registerOnTouched` e `setDisabledState`, registrada em `NG_VALUE_ACCESSOR`. São umas vinte linhas para o que hoje cabe em uma.

Os dois mundos conversam. Um componente com `ControlValueAccessor` aceita `[formField]`, e um `FormValueControl` funciona também dentro de formulários reativos e com `ngModel`.

> [!atencao] Fora do formulário também serve
>
> Como o encaixe é um `model`, `<app-nota [(value)]="minhaNota" />` funciona sem formulário nenhum. Um componente, dois usos.
