> [!definicao]
>
> O **Angular Aria** é um pacote de **diretivas** que fazem abas, menus, listas e árvores funcionarem com teclado e leitor de tela. Ele não traz **nenhum visual**: você escreve o HTML e o CSS, e ele põe o comportamento.

> [!analogia] O manequim
>
> O manequim tem as articulações certas: o braço dobra onde deve, a cabeça gira. Não tem roupa nem rosto. Você veste como quiser, e a pose sai **correta**. Costurar é trabalho seu; a anatomia já veio pronta.

```animacao
manequim-do-atelie-angular
```

## O trabalho escondido de umas abas

Abas parecem três botões. Para funcionarem para todo mundo, precisam de tudo isto:

- setas para mudar de aba, `Home` e `End` para as pontas;
- o `Tab` do teclado entra no grupo **uma vez** e sai para o painel;
- `role="tab"`, `aria-selected`, `aria-controls` e o painel ligado de volta.

Com o Angular Aria, você escreve quatro diretivas:

```bash
npm install @angular/aria
```

```ts ficha-em-abas.ts
import { Tab, TabContent, TabList, TabPanel, Tabs } from '@angular/aria/tabs';
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-ficha-em-abas',
  imports: [Tab, TabContent, TabList, TabPanel, Tabs],
  template: `
    <div ngTabs>
      <div ngTabList aria-label="Ficha da Pipoca" [(selectedTab)]="aba">
        <button ngTab value="resumo">Resumo</button>
        <button ngTab value="exames">Exames</button>
        <button ngTab value="vacinas">Vacinas</button>
      </div>
      <div ngTabPanel value="resumo">
        <ng-template ngTabContent>Gata, 3 anos.</ng-template>
      </div>
      <div ngTabPanel value="exames">
        <ng-template ngTabContent>Dois exames prontos.</ng-template>
      </div>
      <div ngTabPanel value="vacinas">
        <ng-template ngTabContent>Em dia.</ng-template>
      </div>
    </div>
  `,
  styles: `
    [ngTab][aria-selected='true'] {
      border-bottom: 3px solid seagreen;
    }
  `,
})
export class FichaEmAbas {
  readonly aba = signal<string | undefined>('resumo');
}
```

O que aparece no HTML, sem você ter escrito:

| Elemento | Ganhou |
| --- | --- |
| A lista | `role="tablist"` |
| Cada botão | `role="tab"`, `aria-selected`, `aria-controls` |
| Cada painel | `role="tabpanel"`, `aria-labelledby` |

Repare no CSS: em vez de uma classe `ativa`, ele se apoia no **`aria-selected`**. Se o atributo estiver errado, o visual também fica, e você percebe na hora.

O `ngTabContent` só cria o conteúdo quando a aba é **aberta pela primeira vez**.

## O que há no pacote

| Grupo | Padrões |
| --- | --- |
| Escolher | Lista, seleção, seleção múltipla, *autocomplete*, *combobox* |
| Comandar | Menu, barra de menu, barra de ferramentas |
| Organizar | Abas, sanfona, árvore, grade |

Cada um tem um guia na documentação, com exemplos prontos para copiar o HTML.

## Quando usar

> [!sim] O desenho é seu, e o comportamento é um desses
>
> É o caso perfeito.

> [!nao] Um botão, um link, um campo
>
> O HTML já sabe fazer. Um `<button>` não precisa de biblioteca.

> [!nao] Uma sanfona comum
>
> [`<details>`](/conceitos/details-e-acordeoes) resolve sem JavaScript.

> [!nao] Abas que mudam o endereço
>
> Se cada aba é uma página, com link próprio, isso é navegação. Use [rotas aninhadas](/conceitos/rotas-aninhadas-no-angular).

> [!nao] Pôr `role="tab"` à mão num `<div>`
>
> O leitor de tela promete setas que não funcionam. Um papel errado é **pior que nenhum**. Se for escrever `role`, escreva o comportamento junto, ou use uma peça pronta.

## Conferir de verdade

Largue o mouse. Entre com `Tab`, ande com as setas, saia com `Tab` de novo. Se você se perder, alguém também vai. Depois ligue o leitor de tela do sistema e ouça: ele deve dizer “aba, 1 de 3, selecionada”.

> [!atencao] O que ele não faz
>
> Contraste, tamanho do texto, rótulo claro e ordem lógica continuam com você. O pacote cuida do **funcionamento**. O [próximo artigo](/conceitos/acessibilidade-no-angular) cuida do resto.
