> [!definicao]
>
> Nesta parte, a agenda deixa de ser só leitura. Entra o formulário de marcar, com [Signal Forms](/conceitos/signal-forms): regras no navegador, a recusa do **servidor** no lugar certo e uma rede de proteção para quem clica em “voltar” sem querer.

> [!analogia] Água e luz
>
> A casa tem parede e teto. Agora entram os canos: abre-se a torneira **aqui**, e a água chega **lá**. É a parte que ninguém fotografa, e a que faz a casa servir para morar.

## Passo 1: o formulário

```ts agenda/marcar-consulta.ts
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormField, FormRoot, form, minLength, required, validate } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { Consultas } from './consultas';

const VAZIO = { pet: '', tutor: '', hora: '' };

@Component({
  selector: 'app-marcar-consulta',
  imports: [FormField, FormRoot, RouterLink],
  template: `
    <h1 tabindex="-1">Marcar consulta</h1>
    <form [formRoot]="pedido">
      <label>Pet <input [formField]="pedido.pet" /></label>
      <label>Tutor <input [formField]="pedido.tutor" /></label>
      <label>Hora <input type="time" [formField]="pedido.hora" /></label>

      @for (erro of pedido().errorSummary(); track $index) {
        @if (erro.fieldTree().touched()) {
          <p role="alert">{{ erro.message }}</p>
        }
      }

      <button type="submit" [disabled]="pedido().submitting()">
        {{ pedido().submitting() ? 'Marcando…' : 'Marcar' }}
      </button>
      <a routerLink="/">Voltar</a>
    </form>
  `,
})
export class MarcarConsulta {
  private readonly consultas = inject(Consultas);
  private readonly router = inject(Router);
  private readonly dados = signal(VAZIO);
  private salvou = false;

  protected readonly pedido = form(
    this.dados,
    (campo) => {
      required(campo.pet, { message: 'Qual é o pet?' });
      required(campo.tutor, { message: 'Quem é o tutor?' });
      minLength(campo.tutor, 3, { message: 'Escreva o nome do tutor.' });
      required(campo.hora, { message: 'Escolha a hora.' });
      validate(campo.hora, ({ value }) =>
        value() && (value() < '08:00' || value() > '18:00')
          ? { kind: 'fechado', message: 'Atendemos das 8h às 18h.' }
          : undefined,
      );
    },
    {
      submission: {
        action: async (campos) => {
          try {
            await this.consultas.marcar(campos().value());
          } catch (e) {
            return e instanceof HttpErrorResponse && e.status === 409
              ? { kind: 'ocupado', message: 'Este horário já foi.', fieldTree: campos.hora }
              : { kind: 'servidor', message: 'Não deu para marcar agora.' };
          }
          this.salvou = true;
          await this.router.navigateByUrl('/');
          return;
        },
        onInvalid: (campos) => campos().errorSummary()[0]?.fieldTree().focusBoundControl(),
      },
    },
  );

  podeSair(): boolean {
    return this.salvou || !this.pedido().dirty() || confirm('Sair sem marcar?');
  }
}
```

Três pontos merecem uma segunda leitura:

| Trecho | Por quê |
| --- | --- |
| `value() < '08:00'` | O campo de hora entrega texto, sempre com dois dígitos, e a ordem alfabética coincide com a do relógio |
| `fieldTree: campos.hora` | Liga o erro do servidor ao **campo** certo |
| `onInvalid` | Leva o cursor ao primeiro campo com problema |

A regra do horário ocupado **não** está no formulário. O navegador não sabe o que outra recepcionista marcou há um segundo. Só o servidor sabe, e ele responde 409.

## Passo 2: a rota e a proteção

```ts app.routes.ts
import { CanDeactivateFn, Routes } from '@angular/router';
import type { MarcarConsulta } from './agenda/marcar-consulta';

const avisarAoSair: CanDeactivateFn<MarcarConsulta> = (tela) => tela.podeSair();

export const routes: Routes = [
  {
    path: '',
    title: 'Agenda | Bicho Bom',
    loadComponent: () => import('./agenda/agenda-do-dia').then((m) => m.AgendaDoDia),
  },
  {
    path: 'marcar',
    title: 'Marcar consulta | Bicho Bom',
    canDeactivate: [avisarAoSair],
    loadComponent: () => import('./agenda/marcar-consulta').then((m) => m.MarcarConsulta),
  },
  { path: '**', redirectTo: '' },
];
```

O **`import type`** traz só o tipo, e garante que o código do formulário fique no arquivo dele, baixado só quando alguém abre `/marcar`.

## Passo 3: um pouco de forma

```css src/styles.css
:root {
  color-scheme: light dark;
  font-family: system-ui, sans-serif;
}
main {
  max-width: 40rem;
  margin: 2rem auto;
  padding: 0 1rem;
}
form {
  display: grid;
  gap: 1rem;
}
[role='alert'] {
  color: light-dark(firebrick, lightcoral);
}
```

> [!sim] Confira
>
> Quatro caminhos, com a tela aberta:

1. Clique em **Marcar** com tudo vazio. As mensagens aparecem, e o cursor vai ao campo Pet.
2. Escolha 07:00. “Atendemos das 8h às 18h.”
3. Escolha 09:00, que é da Pipoca. “Este horário já foi.”
4. Escolha 11:00. Você volta à agenda, e a consulta está lá, **no lugar certo da ordem**.

Agora comece a digitar e clique em **Voltar**. O navegador pergunta antes.

## Decisões que valem copiar

> [!sim] O serviço não conhece tela, e a tela não conhece endereço de API
>
> Trocar um não mexe no outro.

> [!sim] Nenhum dado é duplicado
>
> A lista vive no `Consultas`. O formulário marca, pede para recarregar e vai embora.

> [!nao] Somar a consulta na lista à mão, sem recarregar
>
> É mais rápido na tela, e aí são **duas verdades**. Em telas em que a espera incomoda, veja a [atualização otimista](/conceitos/salvar-dados-no-angular).

## Para treinar

- Um campo de busca que sobrevive ao recarregar, com o filtro [no endereço](/conceitos/filtros-na-url-com-angular).
- Um botão de remarcar, que abre o formulário já preenchido.
- Confirmar antes de desmarcar, com uma janela do [Material](/conceitos/angular-material) ou um [`<dialog>`](/conceitos/elemento-dialog).

> [!atencao] Última parte
>
> [Testes e publicação](/conceitos/projeto-clinica-testes-e-publicacao-com-angular): provar que os quatro caminhos funcionam sem clicar em nada, e pôr no ar.
