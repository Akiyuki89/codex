> [!definicao]
>
> Erro **esperado**, como “senha errada”, se trata onde acontece. Erro **inesperado** é o defeito que ninguém previu. Para esse, o Angular tem duas redes: o **`ErrorHandler`**, que registra tudo, e o bloco **`@boundary`**, que evita que uma parte derrube a tela.

> [!analogia] O disjuntor de casa
>
> Um chuveiro com defeito não pode deixar a casa inteira no escuro. O **disjuntor** desliga só aquele circuito, e a geladeira continua. O `@boundary` é o disjuntor de um pedaço da tela; o `ErrorHandler` é quem anota o que aconteceu, para o eletricista.

```animacao
disjuntor-de-casa-angular
```

## Registrar o que escapou

Um projeto novo já vem com `provideBrowserGlobalErrorListeners()` no `app.config.ts`, que leva ao `ErrorHandler` também os erros soltos do navegador. Falta trocar o que ele faz com eles. De fábrica, só escreve no console:

```ts registro-de-erros.ts
import { ErrorDetails, ErrorHandler, Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Service()
export class RegistroDeErros implements ErrorHandler {
  private readonly http = inject(HttpClient);

  handleError(erro: unknown) {
    console.error(erro);
    this.enviar(erro);
  }

  onViewError(erro: Error, _: ErrorDetails) {
    this.enviar(erro);
  }

  private enviar(erro: unknown) {
    const texto = erro instanceof Error ? erro.message : String(erro);
    this.http.post('/api/erros', { texto }).subscribe({ error: () => {} });
  }
}
```

```ts app.config.ts
import { ApplicationConfig, ErrorHandler, provideBrowserGlobalErrorListeners } from '@angular/core';
import { RegistroDeErros } from './registro-de-erros';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: ErrorHandler, useExisting: RegistroDeErros },
  ],
};
```

O `error: () => {}` é de propósito: se o envio do erro também falhar, ele não pode gerar **outro** erro e entrar em círculo.

## Isolar um pedaço da tela

```ts painel.ts
import { Component } from '@angular/core';
import { Grafico } from './grafico';

@Component({
  selector: 'app-painel',
  imports: [Grafico],
  template: `
    <h2>Hoje na clínica</h2>
    @boundary {
      <app-grafico />
    } @error {
      <p role="alert">O gráfico falhou: {{ $error.message }}</p>
      <button (click)="$reset()">Tentar de novo</button>
    }
    <p>12 consultas</p>
  `,
})
export class Painel {}
```

Se o `app-grafico` lançar um erro ao nascer ou ao atualizar, só ele some. O resto da página segue. O **`$error`** traz o erro, e o **`$reset()`** monta o trecho de novo.

> [!nao] `@boundary` é prévia
>
> Ele chegou na 22.2 como *developer preview*. Funciona e está documentado, mas a escrita ainda pode mudar. Guarde em mente ao usar num projeto grande.

## O que o @boundary não pega

| Erro | Quem trata |
| --- | --- |
| Montar ou atualizar o componente | `@boundary` |
| Dentro de um clique | `ErrorHandler` |
| `HttpClient` sem tratamento | `ErrorHandler` |
| `resource` e `httpResource` | Fica no `error()` deles. Só vira exceção se você ler `value()` |
| Conteúdo recebido por `ng-content` | O `@boundary` de quem **escreveu** o conteúdo |

A lógica é: o disjuntor protege o **desenho** da tela. Um clique que falha não estraga o desenho.

Quem avisa o registro sobre um erro que o `@boundary` segurou é o método **`onViewError`**. Sem ele, o defeito ficaria invisível para a equipe.

## Escolher onde pôr

> [!sim] Peças de fora ou frágeis
>
> Gráficos, mapas, um bloco montado com dados que você não controla.

> [!nao] Em volta de tudo
>
> Um erro só trocaria a página inteira por uma frase. Vários disjuntores pequenos valem mais que um geral.

> [!nao] No lugar de tratar
>
> Se você **sabe** que pode falhar, mostre a mensagem certa, com o próximo passo.

> [!atencao] Um `catch` vazio
>
> `catch {}` esconde o defeito de você também. Se não souber o que fazer com o erro, deixe-o subir: a rede de proteção existe para isso. No React, a ideia parecida se chama [error boundary](/conceitos/error-boundaries).
