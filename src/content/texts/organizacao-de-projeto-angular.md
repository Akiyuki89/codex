> [!definicao]
>
> Projeto pequeno cabe em qualquer arrumação. No grande, a pergunta vira “**onde** eu mexo para mudar a agenda?”. Se a resposta é **uma pasta**, a organização está boa.

> [!analogia] Os corredores do supermercado
>
> Ninguém separa o mercado em “caixas”, “vidros” e “sacos”. Os corredores são **café da manhã**, **limpeza**, **bebidas**: o pão fica perto da manteiga, embora um venha em saco e o outro em pote. Você acha pelo que quer fazer.

```animacao
corredores-do-supermercado-angular
```

## Por assunto

```arvore
src/app/
  agenda/
    agenda.routes.ts
    agenda-do-dia.ts
    agenda-do-dia.spec.ts
    marcar-consulta.ts
    consultas.ts
  pets/
    pets.routes.ts
    ficha-do-pet.ts
    pets.ts
  comum/
    botao.ts
    sessao.ts
  app.config.ts
  app.routes.ts
  app.ts
```

O guia de estilo oficial recomenda o mesmo, e pede para **evitar** pastas como `components`, `services` e `directives`. Com elas, mexer na agenda abre cinco pastas.

| Regra do guia | Exemplo |
| --- | --- |
| Nome de arquivo com hífen | `ficha-do-pet.ts` |
| Mesmo nome da classe | `FichaDoPet` |
| Teste ao lado | `ficha-do-pet.spec.ts` |
| Sem nome genérico | Nada de `utils.ts` ou `helpers.ts` |

Projeto criado antes da versão 20 traz o sufixo do tipo: `ficha-do-pet.component.ts`, classe `FichaDoPetComponent`. Os dois jeitos funcionam. **Siga o que já existe** no projeto.

## Cada assunto tem a sua porta

A rota do assunto mora com ele, e o `app.routes.ts` só aponta:

```ts app.routes.ts
import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: 'agenda', loadChildren: () => import('./agenda/agenda.routes') },
  { path: '', pathMatch: 'full', redirectTo: 'agenda' },
];
```

```ts agenda/agenda.routes.ts
import { Routes } from '@angular/router';
import { AgendaDoDia } from './agenda-do-dia';

export default [{ path: '', component: AgendaDoDia }] satisfies Routes;
```

```ts agenda/agenda-do-dia.ts
import { Component } from '@angular/core';

@Component({ selector: 'app-agenda-do-dia', template: `<h1>Agenda</h1>` })
export class AgendaDoDia {}
```

De brinde, cada assunto vira um [arquivo à parte](/conceitos/carregamento-sob-demanda-no-angular) no build.

## A regra que evita o nó

```ramos
Quem pode importar quem
  app
    agenda
    pets
      comum
```

Um assunto usa o `comum`. O `comum` **não** conhece assunto nenhum. E um assunto não importa de dentro do outro: se a agenda precisa do nome do pet, ela pede pela API, ou a peça sobe para o `comum`.

> [!nao] Deixar isso só combinado
>
> Dura até a primeira sexta-feira com pressa. Ponha uma máquina para vigiar.

## O lint como fiscal

```bash
ng add angular-eslint
ng lint
```

No `eslint.config.js`, uma regra para a pasta da agenda:

```js eslint.config.js
{
  files: ['src/app/agenda/**/*.ts'],
  rules: {
    'no-restricted-imports': ['error', {
      patterns: [{ group: ['**/financeiro/**'], message: 'A agenda não conhece o financeiro.' }],
    }],
  },
},
```

Alguém desobedece, e o `ng lint` responde:

```text Saída, encurtada
error  '../financeiro/caixa' import is restricted from being used by a pattern. A agenda não conhece o financeiro
error  <img/> element must have a text alternative
error  Elements with interaction handlers must be focusable
```

As duas últimas linhas vêm de fábrica: o pacote também confere [acessibilidade](/conceitos/acessibilidade-no-angular) nos templates.

## O que vai para o comum

> [!sim] Usado em três lugares, e igual nos três
>
> Botão, sessão, formato de data.

> [!nao] Usado em um
>
> Fica onde está. Mudar de pasta depois custa um minuto; desfazer um “comum” inchado custa semanas.

> [!atencao] Quando a pasta não basta
>
> Vários times, ou mais de uma aplicação? Aí os assuntos viram [bibliotecas](/conceitos/bibliotecas-no-angular), e a fronteira passa a ser de verdade.
