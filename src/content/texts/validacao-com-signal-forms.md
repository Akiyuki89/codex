> [!definicao]
>
> As regras de um formulário ficam numa **função**, no segundo argumento de `form()`. Ela recebe os **caminhos** dos campos, e você diz o que cada um exige. O Angular confere a cada mudança e guarda os erros em `errors()`.

> [!analogia] O caixa e a nota falsa
>
> O caixa do mercado passa a nota na luz, sente o papel e confere o número. São **várias provas** na mesma nota, e ele anota **todas** as que falharam. A pessoa recebe uma explicação, e não um simples “não”.

```animacao
caixa-e-nota-falsa-angular
```

## Regras prontas

```ts cadastro.ts
import { Component, signal } from '@angular/core';
import { FormField, email, form, max, min, minLength, required } from '@angular/forms/signals';

@Component({
  selector: 'app-cadastro',
  imports: [FormField],
  template: `
    <form novalidate>
      <label>Nome <input [formField]="ficha.nome" /></label>
      @if (ficha.nome().touched()) {
        @for (erro of ficha.nome().errors(); track erro.kind) {
          <p role="alert">{{ erro.message }}</p>
        }
      }
      <label>E-mail <input type="email" [formField]="ficha.email" /></label>
      <label>Peso <input type="number" [formField]="ficha.peso" /></label>
    </form>
  `,
})
export class Cadastro {
  readonly dados = signal({ nome: '', email: '', peso: null as number | null });

  readonly ficha = form(this.dados, (campo) => {
    required(campo.nome, { message: 'Diga o nome do pet.' });
    minLength(campo.nome, 2, { message: 'O nome precisa de duas letras.' });
    email(campo.email, { message: 'Este e-mail parece incompleto.' });
    min(campo.peso, 0.1, { message: 'O peso é maior que zero.' });
    max(campo.peso, 90, { message: 'Confira a balança.' });
  });
}
```

As prontas são `required`, `email`, `min`, `max`, `minLength`, `maxLength`, `minDate`, `maxDate` e `pattern`. Sem o `message`, o erro vem só com o `kind`, como `'required'`, e a tela fica sem texto.

O `touched()` evita a grosseria de mostrar “obrigatório” antes de a pessoa digitar. O erro aparece quando ela **sai** do campo.

> [!nao] `email` com campo vazio
>
> Vazio **passa** em todas, menos em `required`. É de propósito: um campo opcional vazio está certo. Precisa dos dois? Use as duas regras.

## A sua regra

**`validate`** recebe uma função que devolve um erro, ou `null` se estiver tudo bem:

```ts internacao.ts
import { Component, signal } from '@angular/core';
import { form, required, validate } from '@angular/forms/signals';

@Component({ selector: 'app-internacao', template: `{{ f().valid() }}` })
export class Internacao {
  readonly dados = signal({ entrada: '2026-12-27', saida: '2026-12-20', cirurgia: false, sala: '' });

  readonly f = form(this.dados, (campo) => {
    validate(campo.saida, ({ value, valueOf }) =>
      value() < valueOf(campo.entrada)
        ? { kind: 'datas', message: 'A alta vem depois da entrada.' }
        : null,
    );
    required(campo.sala, {
      when: ({ valueOf }) => valueOf(campo.cirurgia),
      message: 'Cirurgia precisa de sala.',
    });
  });
}
```

O **`valueOf`** lê outro campo. Como ele é reativo, mudar a **entrada** também refaz a conferência da **saída**. E a opção **`when`** liga a regra só em certos casos.

## Perguntar ao servidor

```ts com-servidor.ts
import { Component, signal } from '@angular/core';
import { debounce, form, minLength, validateHttp } from '@angular/forms/signals';

@Component({
  selector: 'app-com-servidor',
  template: `{{ f.chip().pending() ? 'conferindo' : (f.chip().errors()[0]?.message ?? 'ok') }}`,
})
export class ComServidor {
  readonly dados = signal({ chip: '' });

  readonly f = form(this.dados, (campo) => {
    debounce(campo.chip, 300);
    minLength(campo.chip, 4);
    validateHttp(campo.chip, {
      request: ({ value }) => (value() ? `/api/chips/${value()}` : undefined),
      onSuccess: (r: { livre: boolean }) =>
        r.livre ? null : { kind: 'usado', message: 'Este chip já tem dono.' },
      onError: () => ({ kind: 'rede', message: 'Não deu para conferir agora.' }),
    });
  });
}
```

O `validateHttp` só roda depois que as regras comuns passaram, e cancela o pedido velho se o valor mudar. O **`debounce`** espera a pessoa parar de digitar.

## Campos que somem ou travam

Na mesma função cabem `disabled`, `readonly` e `hidden`, com a opção `when`. Um campo nesses estados **não é validado**, então um endereço escondido nunca trava o envio. Atenção: `hidden` só marca o estado, e quem tira da tela é o seu `@if`.

> [!atencao] Reaproveitar regras
>
> `schema<Endereco>((e) => { … })` guarda um conjunto de regras, e `apply(campo.entrega, enderecoSchema)` aplica. Endereço de entrega e de cobrança dividem as mesmas linhas.
