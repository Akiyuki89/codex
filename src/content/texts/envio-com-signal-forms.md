> [!definicao]
>
> No envio, um formulário precisa conferir tudo, mostrar os erros, evitar o clique duplo e falar com o servidor. A diretiva **`[formRoot]`** e a opção **`submission`** fazem essa sequência por você.

> [!analogia] A urna eletrônica
>
> Você confere os dados na tela. Se falta algo, ela apita e **não aceita**. Apertou confirma: ela trava por um instante, grava e só então toca o som de fim. Apertar duas vezes **não** vale dois votos.

```animacao
urna-eletronica-angular
```

## Do botão ao servidor

```ts agendar.ts
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormField, FormRoot, form, required } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';

const VAZIO = { pet: '', hora: '' };

@Component({
  selector: 'app-agendar',
  imports: [FormField, FormRoot],
  template: `
    <form [formRoot]="pedido">
      <label>Pet <input [formField]="pedido.pet" /></label>
      <label>Hora <input type="time" [formField]="pedido.hora" /></label>
      @for (erro of pedido().errorSummary(); track $index) {
        @if (erro.fieldTree().touched()) {
          <p role="alert">{{ erro.message }}</p>
        }
      }
      <button type="submit" [disabled]="pedido().submitting()">
        {{ pedido().submitting() ? 'Enviando…' : 'Agendar' }}
      </button>
    </form>
    @if (pronto()) {
      <p role="status">Consulta marcada.</p>
    }
  `,
})
export class Agendar {
  private readonly http = inject(HttpClient);
  protected readonly pronto = signal(false);
  protected readonly dados = signal(VAZIO);

  protected readonly pedido = form(
    this.dados,
    (campo) => {
      required(campo.pet, { message: 'Qual é o pet?' });
      required(campo.hora, { message: 'Escolha a hora.' });
    },
    {
      submission: {
        action: async (campos) => {
          try {
            await firstValueFrom(this.http.post('/api/consultas', campos().value()));
          } catch (e) {
            const ocupado = e instanceof HttpErrorResponse && e.status === 409;
            return ocupado
              ? { kind: 'ocupado', message: 'Este horário já foi.', fieldTree: campos.hora }
              : { kind: 'servidor', message: 'Não deu para agendar agora.' };
          }
          this.pronto.set(true);
          campos().reset(VAZIO);
          return;
        },
        onInvalid: (campos) => campos().errorSummary()[0]?.fieldTree().focusBoundControl(),
      },
    },
  );
}
```

## O que acontece no clique

**O caminho do envio**

```fluxo
A página **não recarrega**: o `formRoot` cuida disso
Todos os campos viram `touched`, e os erros aparecem
Alguma regra falhou? Chama `onInvalid` e para aqui
Roda a `action`, com `submitting()` verdadeiro
A ação devolveu erros? Eles vão para os campos
Não devolveu nada? Deu certo
```

O `formRoot` também desliga a validação do próprio navegador, para as mensagens serem as suas.

## Erros do servidor

O servidor sabe coisas que a tela não sabe, como o horário que acabou de ser tomado. Devolva da ação um objeto de erro:

| Campo | Serve para |
| --- | --- |
| `kind` | Um nome curto para o tipo do erro |
| `message` | O texto para a pessoa |
| `fieldTree` | De qual campo é. Sem ele, é do formulário inteiro |

Esses erros **somem sozinhos** quando a pessoa edita o campo. Eles são a resposta de uma tentativa, e não uma regra permanente.

## Levar ao primeiro problema

Num formulário comprido, o erro pode estar fora da tela. O **`onInvalid`** acima pega o primeiro da lista e põe o foco nele, com `focusBoundControl()`. Para quem usa teclado ou leitor de tela, isso muda tudo.

> [!nao] `<button [disabled]="pedido().invalid()">`
>
> Parece cuidadoso, mas a pessoa fica olhando um botão morto **sem saber o que falta**. Deixe clicar e mostre os erros. Trave só durante o envio.

## Conferência ainda em curso

Se há um [validateHttp](/conceitos/validacao-com-signal-forms) no meio do caminho, o envio **não espera** por ele: por padrão, basta nada ter falhado até ali. Para exigir que termine, use `ignoreValidators: 'none'` dentro de `submission`.

## Enviar sem um botão

`submit(pedido, { action })` faz a mesma sequência por código. Serve para salvar rascunho, avançar num passo a passo ou enviar de fora do `<form>`. Ela devolve uma Promise com `true` ou `false`.

> [!atencao] Se a ação lançar um erro
>
> A Promise é rejeitada, e o erro vai para o [ErrorHandler](/conceitos/tratamento-de-erros-no-angular), sem mensagem na tela. Trate dentro da ação e **devolva** algo que a pessoa entenda.
