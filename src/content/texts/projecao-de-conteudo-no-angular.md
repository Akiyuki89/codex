> [!definicao]
>
> **Projeção de conteúdo** é escrever HTML **entre as etiquetas** de um componente e vê-lo aparecer dentro dele. O lugar é marcado com **`<ng-content />`**.

> [!analogia] O porta-retrato
>
> A loja vende a moldura: madeira, vidro e apoio. A **foto** é sua. O fabricante não sabe se será a do casamento ou a do cachorro, e nem precisa. Ele só garante que existe um espaço do tamanho certo. O `<ng-content />` é esse espaço.

```animacao
porta-retrato-angular
```

## A moldura

```ts moldura.ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-moldura',
  template: `
    <section class="moldura">
      <ng-content />
    </section>
  `,
  styles: `
    .moldura {
      border: 1px solid silver;
      border-radius: 0.5rem;
      padding: 1rem;
    }
  `,
})
export class Moldura {}
```

```ts mural.ts
import { Component } from '@angular/core';
import { Moldura } from './moldura';

@Component({
  selector: 'app-mural',
  imports: [Moldura],
  template: `
    <app-moldura>
      <h2>Campanha de vacinação</h2>
      <p>Sábado, das 9h às 13h.</p>
    </app-moldura>
  `,
})
export class Mural {}
```

A mesma moldura serve para um aviso, um formulário ou uma lista.

## Vários espaços

O **`select`** diz o que cada espaço aceita, usando um seletor simples de CSS:

```ts janela.ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-janela',
  template: `
    <header><ng-content select="[titulo]">Aviso</ng-content></header>
    <div><ng-content /></div>
    <footer><ng-content select="[acoes]" /></footer>
  `,
})
export class Janela {}
```

```ts confirmacao.ts
import { Component } from '@angular/core';
import { Janela } from './janela';

@Component({
  selector: 'app-confirmacao',
  imports: [Janela],
  template: `
    <app-janela>
      <h2 titulo>Cancelar a consulta?</h2>
      <p>Pipoca vai perder o horário das 10h.</p>
      <button acoes type="button">Cancelar</button>
    </app-janela>
    <app-janela>Só um recado.</app-janela>
  `,
})
export class Confirmacao {}
```

- O que combina com um `select` vai para aquele lugar, **em qualquer ordem** que você escrever.
- O que sobra vai para o `<ng-content />` **sem** `select`. Se não houver um, some.
- O texto **dentro** de `<ng-content>` é o padrão. A segunda janela, sem título, mostra “Aviso”.

## De quem é o conteúdo

O `<p>` está desenhado dentro da `Janela`, mas foi escrito na `Confirmacao`. Por isso ele enxerga os dados da **Confirmacao** e usa o estilo **dela**. A moldura não mexe na foto.

## Entrada ou conteúdo?

> [!sim] Entrada
>
> Um texto curto, um número, uma escolha: `titulo="Aviso"`.

> [!sim] Conteúdo
>
> Quem usa precisa de HTML livre: um ícone, um link no meio da frase, um botão.

> [!nao] Dez entradas para montar um cartão
>
> `icone`, `iconeCor`, `rodape`, `rodapeLink`… Isso é HTML disfarçado. Abra espaços.

## O limite

O conteúdo projetado é **criado sempre**, ainda que a moldura não o mostre. Colocar o `<ng-content />` dentro de um `@if` esconde, mas não economiza. Para criar só quando precisar, ou repetir o mesmo conteúdo várias vezes, a ferramenta é o [ng-template](/conceitos/ng-template-no-angular).

> [!atencao] O seletor é fixo
>
> O `select` é resolvido na montagem. Uma classe ligada por condição, como `[class.titulo]="…"`, não é vista por ele. Use um atributo escrito direto no HTML, como `titulo`.
