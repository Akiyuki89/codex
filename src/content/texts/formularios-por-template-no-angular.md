> [!definicao]
>
> Nos **formulários por template**, quase tudo mora no **HTML**. A diretiva **`ngModel`** liga cada campo a um valor da classe, e as regras são os atributos que você já conhece: `required`, `minlength`, `email`.

> [!analogia] O formulário de papel
>
> Na recepção, você recebe uma folha. As instruções estão **impressas nela**: “obrigatório”, “letra de forma”. Não existe outro documento explicando. Para uma folha, é perfeito. Para trinta folhas que dependem umas das outras, vira confusão.

```animacao
formulario-de-papel-angular
```

## Um exemplo completo

```ts contato.ts
import { Component, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

@Component({
  selector: 'app-contato',
  imports: [FormsModule],
  template: `
    <form #f="ngForm" (ngSubmit)="enviar(f)">
      <label>
        Nome
        <input name="nome" required minlength="2" [(ngModel)]="nome" #campo="ngModel" />
      </label>
      @if (campo.invalid && campo.touched) {
        <p role="alert">O nome precisa de duas letras.</p>
      }
      <label>Recado <textarea name="recado" [(ngModel)]="recado"></textarea></label>
      <button type="submit">Enviar</button>
    </form>
    <p>{{ aviso() }}</p>
  `,
})
export class Contato {
  protected readonly nome = signal('');
  protected readonly recado = signal('');
  protected readonly aviso = signal('');

  protected enviar(f: NgForm) {
    if (f.invalid) {
      f.control.markAllAsTouched();
      return;
    }
    this.aviso.set(`Obrigada, ${this.nome()}.`);
    f.resetForm();
  }
}
```

## Peça por peça

| Escrita | O que faz |
| --- | --- |
| `[(ngModel)]="nome"` | Liga campo e signal, nos dois sentidos |
| `name="nome"` | Registra o campo dentro do `<form>` |
| `#f="ngForm"` | Dá um nome ao formulário inteiro |
| `#campo="ngModel"` | Dá um nome a este campo, para ler o estado |
| `(ngSubmit)` | Roda no envio, sem recarregar a página |

O `[(ngModel)]` aceita um **signal** diretamente, sem os parênteses de leitura, como todo [model](/conceitos/model-no-angular). Em código antigo, você verá uma propriedade comum no lugar.

Basta importar o `FormsModule` para que todo `<form>` do template vire um formulário do Angular, mesmo sem o `#f`.

## Os dois erros clássicos

> [!nao] Esquecer o `FormsModule` nos `imports`
>
> A montagem acusa `NG8002`: não dá para ligar a `ngModel`, porque não é uma propriedade conhecida de `input`. É provavelmente o erro mais pesquisado do Angular.

> [!nao] Esquecer o `name`
>
> Dentro de um `<form>`, um `ngModel` sem `name` quebra ao abrir a tela, com o erro `NG01352`. Se o campo não deve fazer parte do envio, use `[ngModelOptions]="{ standalone: true }"`.

## As classes de estado

O Angular põe classes em cada campo, e você pode usá-las no CSS:

| Classe | Quando |
| --- | --- |
| `ng-touched` / `ng-untouched` | Já saiu do campo ou não |
| `ng-dirty` / `ng-pristine` | Mudou o valor ou não |
| `ng-valid` / `ng-invalid` | As regras passaram ou não |

```css contato.css
input.ng-invalid.ng-touched {
  border-color: crimson;
}
```

Elas também aparecem nos [formulários reativos](/conceitos/formularios-reativos-no-angular). Em Signal Forms, não, a menos que você peça.

## Onde ele para de ajudar

> [!sim] Dois ou três campos
>
> Contato, busca com filtro, uma preferência.

> [!nao] Regras entre campos
>
> “A saída vem depois da entrada” exige escrever uma [diretiva](/conceitos/diretivas-no-angular) só para isso.

> [!nao] Linhas que entram e saem
>
> Os nomes precisam ser montados à mão, um por linha.

> [!nao] Testar as regras
>
> Elas só existem no HTML. É preciso montar a tela para conferir um `minlength`.

Para tudo isso, [Signal Forms](/conceitos/signal-forms) usa menos linhas e confere os tipos.

> [!atencao] O valor atrasado
>
> O `ngModel` se registra **depois** da primeira pintura. Se um teste ler o campo logo ao criar a tela, encontra vazio. Espere com `await fixture.whenStable()`.
