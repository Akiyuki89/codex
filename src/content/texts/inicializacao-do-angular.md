> [!definicao]
>
> **Inicializar** (*bootstrap*) é o momento em que o Angular pega o **componente principal**, junta os **ajustes** da aplicação e desenha a primeira tela dentro do `index.html`.

> [!analogia] Abrir a loja de manhã
>
> Antes de levantar a porta, alguém acende a luz, liga o caixa e confere o troco. O cliente só entra **depois**. Se o caixa demora a ligar, a porta espera. O `app.config.ts` é a lista do que ligar, e o `bootstrapApplication` é a mão que levanta a porta.

```animacao
abrir-a-loja-angular
```

## O comando que liga

```ts src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { appConfig } from './app/app.config';

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
```

O Angular procura no `index.html` a etiqueta com o `selector` do `App`, que é `app-root`, e desenha o componente ali.

## A lista de ajustes

```ts src/app/app.config.ts
import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { Configuracao } from './configuracao';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideAppInitializer(() => inject(Configuracao).carregar()),
  ],
};
```

Cada função que começa com **`provide`** liga um recurso:

| Função | Liga |
| --- | --- |
| `provideBrowserGlobalErrorListeners()` | O aviso de [erros](/conceitos/tratamento-de-erros-no-angular) que escaparam. Já vem no projeto |
| `provideRouter(routes)` | As [rotas](/conceitos/rotas-no-angular) |
| `provideHttpClient(…)` | Ajustes das [requisições](/conceitos/httpclient-no-angular) |
| `provideAppInitializer(…)` | Uma tarefa antes da primeira tela |

O que você não liga não pesa no pacote final. Por isso os recursos são uma lista, e não um bloco único.

## Uma tarefa antes de abrir

Às vezes a aplicação precisa de algo **antes** de mostrar qualquer tela, como o nome da clínica e o endereço da API, que mudam de um cliente para outro:

```ts src/app/configuracao.ts
import { Service, signal } from '@angular/core';

@Service()
export class Configuracao {
  readonly nomeDaClinica = signal('');

  async carregar() {
    const resposta = await fetch('/configuracao.json');
    const dados: { nome: string } = await resposta.json();
    this.nomeDaClinica.set(dados.nome);
  }
}
```

```ts src/app/app.ts
import { Component, inject } from '@angular/core';
import { Configuracao } from './configuracao';

@Component({
  selector: 'app-root',
  template: `<h1>{{ configuracao.nomeDaClinica() }}</h1>`,
})
export class App {
  protected readonly configuracao = inject(Configuracao);
}
```

```ts src/app/app.routes.ts
import { Routes } from '@angular/router';

export const routes: Routes = [];
```

**O que acontece**

```fluxo
O navegador baixa o index.html e o main.ts
O Angular lê a lista de providers
A tarefa carregar() começa, e ele espera
A resposta chega e o nome é guardado
A primeira tela aparece, já com o nome certo
```

## Quando usar

> [!sim] Vale esperar
>
> Uma configuração sem a qual nenhuma tela funciona, ou o conferir de um login já feito.

> [!nao] Não vale
>
> Buscar a lista de pets. Isso é assunto da página que a mostra: ali cabe um aviso de carregando. Quem segura a abertura deixa a pessoa olhando para uma **tela em branco**.

## Se a tarefa falhar

Se a promessa for rejeitada, a aplicação **não abre**. O erro chega ao `.catch` do `main.ts`, e a página fica vazia. Trate a falha dentro de `carregar()`, com um valor padrão, se der para viver sem a resposta.

> [!atencao] O index.html aparece antes
>
> O que você escrever entre `<app-root>` e `</app-root>` fica visível até o Angular assumir. É o lugar de um “Carregando…” ou do logotipo.
