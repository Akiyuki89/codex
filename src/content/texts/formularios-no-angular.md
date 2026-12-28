> [!definicao]
>
> Um **formulário** guarda o que a pessoa digita, confere e envia. O Angular tem **três sistemas** para isso: **Signal Forms**, **formulários reativos** e **formulários por template**. Eles nasceram em épocas diferentes, e todos continuam funcionando.

> [!analogia] Três gerações de telefone
>
> O telefone de disco, o de teclas e o celular fazem ligação. O de disco resolve um recado; o de teclas está em toda empresa; o celular é o que você compraria **hoje**. Nenhum é errado: depende da casa em que você entrou.

```animacao
tres-geracoes-de-telefone-angular
```

## Os três lado a lado

| | Signal Forms | Reativos | Por template |
| --- | --- | --- | --- |
| Onde mora o dado | Num signal seu | Em `FormControl` | Em campos da classe |
| Onde ficam as regras | Numa função, juntas | Em cada controle | No HTML |
| Tipos conferidos | Sim, sem escrever nada | Sim | Pouco |
| Como avisa mudanças | Signals | Observables | Você cuida |
| Estável desde | Versão 22, de junho de 2026 | Versão 2 | Versão 2 |

## A mesma ideia nos três

Um campo de nome, em cada sistema:

```ts com-signals.ts
import { Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';

@Component({
  selector: 'app-com-signals',
  imports: [FormField],
  template: `<input aria-label="Nome" [formField]="ficha.nome" /> {{ dados().nome }}`,
})
export class ComSignals {
  protected readonly dados = signal({ nome: 'Pipoca' });
  protected readonly ficha = form(this.dados);
}
```

```ts com-reativos.ts
import { Component } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-com-reativos',
  imports: [ReactiveFormsModule],
  template: `<input aria-label="Nome" [formControl]="nome" /> {{ valor() }}`,
})
export class ComReativos {
  protected readonly nome = new FormControl('Pipoca', { nonNullable: true });
  protected readonly valor = toSignal(this.nome.valueChanges, { initialValue: this.nome.value });
}
```

```ts por-template.ts
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-por-template',
  imports: [FormsModule],
  template: `<input aria-label="Nome" name="nome" [(ngModel)]="nome" /> {{ nome() }}`,
})
export class PorTemplate {
  protected readonly nome = signal('Pipoca');
}
```

Os três mantêm o campo e o dado iguais. A diferença aparece quando chegam as regras, os erros e os campos que dependem uns dos outros.

## Nenhum dos três

Para um campo solto, sem validação, você nem precisa de um sistema:

```ts recado.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-recado',
  template: `
    <input aria-label="Recado" [value]="texto()" (input)="texto.set($event.target.value)" />
    <p>{{ texto().length }} letras</p>
  `,
})
export class Recado {
  protected readonly texto = signal('');
}
```

É uma [propriedade](/conceitos/propriedades-no-template-do-angular) e um [evento](/conceitos/eventos-no-angular), nada mais.

## Qual escolher

> [!sim] Projeto novo, na versão 22 ou mais
>
> [Signal Forms](/conceitos/signal-forms).

> [!sim] Projeto que já usa formulários reativos
>
> Continue com [eles](/conceitos/formularios-reativos-no-angular). São estáveis, e a documentação os trata como boa escolha. As telas novas podem usar Signal Forms: os dois convivem.

> [!sim] Dois ou três campos num projeto antigo
>
> [Por template](/conceitos/formularios-por-template-no-angular) resolve.

> [!nao] Reescrever tudo de uma vez
>
> Um formulário que funciona não precisa mudar de sistema. Migre quando for mexer nele por outro motivo.

## O que vale em todos

- Todo campo tem um `<label>`. O texto cinza dentro do campo não substitui o rótulo.
- O tipo certo ajuda no celular: `type="email"`, `inputmode="numeric"`, `autocomplete="name"`.
- O servidor **confere de novo**. O formulário evita engano, e não ataque.

> [!atencao] Tutorial de 2024
>
> Quase todo material mais antigo mostra formulários reativos ou `ngModel`. Não está errado, só é de outra geração. Reconheça pelo `import`: `@angular/forms/signals` é o novo, e `@angular/forms` traz os dois mais velhos.
