> [!definicao]
>
> **Acessibilidade** é fazer a aplicação funcionar para quem não usa mouse, não enxerga a tela ou precisa de letra maior. O [HTML bem escrito](/conceitos/acessibilidade-no-html) faz a maior parte. Numa SPA, sobram três cuidados que são **seus**: foco, anúncio e rótulo.

> [!analogia] A rampa na entrada
>
> A rampa foi feita para a cadeira de rodas, e todo mundo usa: o carrinho de bebê, a mala, quem torceu o pé. Construir junto com o prédio custa pouco. Quebrar a escada depois, para encaixar uma rampa, custa muito.

```animacao
rampa-na-entrada-angular
```

## Primeiro, a etiqueta certa

> [!nao] `<div (click)="salvar()">Salvar</div>`
>
> Não recebe foco, não responde ao Enter e o leitor de tela não diz que é clicável.

> [!sim] `<button type="button" (click)="salvar()">Salvar</button>`
>
> Ganha tudo isso sem uma linha a mais.

Ao criar um componente que é um botão ou um link, use um [seletor de atributo](/conceitos/elemento-host-no-angular) sobre o elemento de verdade, como `button[appBotao]`.

## Ligar atributos ARIA

Eles se ligam como qualquer outra propriedade:

```ts sanfona.ts
import { Component, input, signal } from '@angular/core';

@Component({
  selector: 'app-sanfona',
  template: `
    <button
      type="button"
      [aria-expanded]="aberta()"
      [aria-controls]="id()"
      (click)="aberta.set(!aberta())"
    >
      {{ titulo() }}
    </button>
    <div [id]="id()" [hidden]="!aberta()"><ng-content /></div>
  `,
})
export class Sanfona {
  readonly titulo = input.required<string>();
  readonly id = input.required<string>();
  protected readonly aberta = signal(false);
}
```

O `aria-expanded` precisa dizer `"true"` **ou** `"false"`. O Angular escreve o `false` também, e está certo: sem ele, a pessoa não sabe que aquilo abre.

## O foco depois de navegar

Numa página comum, o navegador anuncia a página nova e o foco volta ao começo. Numa SPA, o link clicado some, e o foco **cai no vazio**. Quem usa leitor de tela não sabe que algo mudou.

```ts foco-na-navegacao.ts
import { DOCUMENT, inject, provideEnvironmentInitializer } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, skip } from 'rxjs';

export const focoNaNavegacao = provideEnvironmentInitializer(() => {
  const documento = inject(DOCUMENT);
  inject(Router)
    .events.pipe(
      filter((e) => e instanceof NavigationEnd),
      skip(1),
      takeUntilDestroyed(),
    )
    .subscribe(() => {
      setTimeout(() => documento.querySelector<HTMLElement>('main h1')?.focus());
    });
});
```

Ponha `focoNaNavegacao` nos `providers` do `app.config.ts`, e `tabindex="-1"` nos títulos, para poderem receber foco por código. O `skip(1)` deixa a primeira abertura em paz.

Junto com um [título de aba](/conceitos/titulos-e-transicoes-no-angular) próprio, a troca de tela passa a ser **percebida**.

## Anunciar o que mudou

“Item salvo” que aparece no canto não é lido por ninguém que não o veja. Há dois jeitos:

```ts salvar.ts
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { Component, inject, signal } from '@angular/core';

@Component({
  selector: 'app-salvar',
  template: `
    <button type="button" (click)="salvar()">Salvar</button>
    <p role="status">{{ aviso() }}</p>
    <button type="button" (click)="copiar()">Copiar link</button>
  `,
})
export class Salvar {
  private readonly voz = inject(LiveAnnouncer);
  protected readonly aviso = signal('');

  protected salvar() {
    this.aviso.set('Ficha salva.');
  }

  protected copiar() {
    this.voz.announce('Link copiado');
  }
}
```

| Jeito | Quando |
| --- | --- |
| `role="status"` num elemento que **já está** na tela | O texto também aparece para quem vê |
| `role="alert"` | Erro que precisa interromper |
| `LiveAnnouncer`, do [CDK](/conceitos/angular-cdk) | Só faz sentido em voz |

> [!nao] Criar o elemento com `@if` junto com o texto
>
> Alguns leitores só percebem mudanças num elemento que **já existia**. Deixe-o vazio na tela e troque o texto.

## Uma lista para revisar

- Dá para fazer tudo só com o teclado? O foco é **visível**?
- Todo campo tem `<label>`? Todo botão de ícone tem `aria-label`?
- A cor é a única pista? “Em vermelho” não diz nada para quem não vê a cor.
- Com zoom de 200%, alguma coisa some?
- Janela aberta prende o foco? O `<dialog>` e o Material já fazem.

O [angular-eslint](/conceitos/ferramentas-do-angular) acha imagem sem `alt`, clique em `<div>` e rótulo solto, enquanto você digita.

> [!atencao] Teste com quem usa
>
> Ferramentas automáticas pegam só uma parte dos problemas. Vinte minutos vendo uma pessoa usar o site com leitor de tela ensinam mais que qualquer lista.
