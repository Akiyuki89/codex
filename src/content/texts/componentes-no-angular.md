> [!definicao]
>
> Um **componente** é um pedaço de tela com nome próprio. No Angular, ele é uma **classe** marcada com **`@Component`**, que junta três coisas: os dados, o que fazer com eles e o HTML que os mostra.

> [!analogia] O carimbo
>
> Você entalha o desenho **uma vez**, na borracha. Depois carimba quantas folhas quiser, e todas saem iguais. Se quiser mudar o desenho, mexe na borracha, e não em cada folha. A classe é o carimbo. Cada `<app-cartao-pet />` na tela é uma marca no papel.

```animacao
carimbo-de-borracha-angular
```

## O menor componente útil

```ts cartao-pet.ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-cartao-pet',
  template: `
    <article>
      <h2>Pipoca</h2>
      <p>Cachorro, 3 anos</p>
    </article>
  `,
})
export class CartaoPet {}
```

- **`@Component({…})`** é um **decorador**: uma anotação que conta ao Angular o que a classe é.
- **`selector`** é o nome da etiqueta. O prefixo `app-` evita confusão com etiquetas do HTML.
- **`template`** é o HTML que aparece.

## Usar dentro de outro

```ts app.ts
import { Component } from '@angular/core';
import { CartaoPet } from './cartao-pet';

@Component({
  selector: 'app-root',
  imports: [CartaoPet],
  template: `
    <h1>Nossos pacientes</h1>
    <app-cartao-pet />
    <app-cartao-pet />
  `,
})
export class App {}
```

São dois imports, e os dois são necessários. O **`import`** do TypeScript traz a classe para o arquivo. O **`imports`** do `@Component` libera a etiqueta **neste template**. Esquecer o segundo dá este erro:

```text
NG8001: 'app-cartao-pet' is not a known element
```

Os dois cartões ainda mostram o Pipoca. Para cada um receber o seu animal, existem as [entradas](/conceitos/input-no-angular).

## Um arquivo ou três

```ts ficha-pet.ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-ficha-pet',
  templateUrl: './ficha-pet.html',
  styleUrl: './ficha-pet.css',
})
export class FichaPet {}
```

```html ficha-pet.html
<h2>Ficha do paciente</h2>
<p>Vacinas em dia.</p>
```

```css ficha-pet.css
h2 {
  color: seagreen;
}
```

| Forma | Boa para |
| --- | --- |
| `template` e `styles` na classe | Componentes curtos, que cabem na tela |
| `templateUrl` e `styleUrl` | HTML maior, ou quando outra pessoa cuida do visual |

O estilo de um componente [vale só para ele](/conceitos/estilos-de-componente-no-angular). O `h2` verde não vaza para o resto da página.

## A árvore

Toda aplicação começa num componente, o `App`, que usa outros, que usam outros:

```ramos
App
Cabecalho
ListaDePets
Rodape
```

Se um componente faz três coisas diferentes, é sinal de que são três componentes.

> [!sim] Bom motivo para criar um
>
> O pedaço se repete, ou tem vida própria: um formulário, um cartão, um menu.

> [!nao] Motivo fraco
>
> Embrulhar um único parágrafo que aparece uma vez. Isso só aumenta o número de arquivos.

## O membro que só o template usa

Por costume, o que só o HTML lê é marcado como **`protected`**, e o que não será trocado, como **`readonly`**. É o que o guia de estilo oficial pede. Você verá os dois em todos os exemplos.

> [!atencao] Cadê o standalone: true?
>
> Entre as versões 14 e 18, era preciso escrever `standalone: true`. Desde a 19, isso é o padrão, e a linha pode sumir. Só escreve `standalone: false` quem ainda declara o componente num [NgModule](/conceitos/ngmodules-no-angular).
