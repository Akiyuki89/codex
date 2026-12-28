> [!definicao]
>
> Na hidratação comum, o Angular liga a página **toda** de uma vez, e para isso baixa o código de tudo. Na **incremental**, um pedaço fica **visível e dormindo**, e só baixa o seu código quando alguém precisa dele.

> [!analogia] Acender só o cômodo em que você entrou
>
> Você chega em casa de noite. Não corre acendendo a casa inteira: a luz da sala acende quando você entra na sala. Os outros cômodos **estão lá**, mobiliados, no escuro. E o quadro da parede nunca vai precisar de tomada.

```animacao
acender-so-o-comodo-angular
```

## Uma palavra a mais no @defer

```ts avaliacoes.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-avaliacoes',
  template: `
    <h2>Avaliações</h2>
    <button type="button" (click)="gostei.set(gostei() + 1)">Gostei: {{ gostei() }}</button>
  `,
})
export class Avaliacoes {
  protected readonly gostei = signal(0);
}
```

```ts pagina.ts
import { Component } from '@angular/core';
import { Avaliacoes } from './avaliacoes';

@Component({
  selector: 'app-pagina',
  imports: [Avaliacoes],
  template: `
    <h1>Banho e tosa</h1>
    @defer (on viewport; hydrate on interaction) {
      <app-avaliacoes />
    } @placeholder {
      <p>Avaliações</p>
    }
  `,
})
export class Pagina {}
```

Sem o `hydrate`, o servidor enviaria só o `@placeholder`. Com ele, envia o **conteúdo de verdade**.

Este é o registro de um navegador real abrindo a página e clicando uma vez:

| Momento | O que aconteceu |
| --- | --- |
| Abriu | O HTML chegou com “Gostei: 0”, já visível |
| | O arquivo de `avaliacoes` **não** foi pedido |
| Clicou | O arquivo desceu |
| Logo depois | O botão mostrou “Gostei: 1” |

Repare no fim: o clique que acordou o bloco **também contou**. Ninguém precisou clicar duas vezes.

## Dois gatilhos na mesma linha

`@defer (on viewport; hydrate on interaction)` responde a duas perguntas diferentes:

| Situação | Vale o gatilho |
| --- | --- |
| A pessoa **abriu** esta página, e o HTML veio do servidor | `hydrate on interaction` |
| Ela **navegou** até aqui, já dentro da aplicação | `on viewport`, com o `@placeholder` antes |

Por isso o `@placeholder` continua necessário.

## Os gatilhos

Os mesmos do [@defer](/conceitos/defer-no-angular), com `hydrate` na frente: `idle`, `viewport`, `interaction`, `hover`, `immediate`, `timer` e `when`. E há um que só existe aqui:

```html
@defer (on viewport; hydrate never) {
  <app-rodape />
} @placeholder {
  <p>Bicho Bom</p>
}
```

O **`hydrate never`** deixa o pedaço dormindo para sempre naquela visita. Um rodapé ou um texto longo não precisam de JavaScript nenhum.

> [!nao] `hydrate never` em algo com botão
>
> O botão aparece e **não faz nada**. Tudo que está dentro dorme junto, inclusive outros `@defer`.

## Blocos dentro de blocos

Um filho não acorda sem o pai. Clicar no de dentro acorda primeiro o de fora, e depois ele, na ordem.

## Onde usar

> [!sim] Página longa e pública
>
> Produto com avaliações, perguntas e “veja também”. O topo acorda logo, e o resto espera.

> [!sim] O que está no topo
>
> Aqui pode. Com a hidratação incremental, o conteúdo já está na tela, e nada pula.

> [!nao] Tela que é toda interação
>
> Um editor vai acordar inteiro no primeiro segundo. Não há o que adiar.

> [!nao] `hydrate when` de um bloco que está dentro de outro, dormindo
>
> A condição mora no pai, e o pai não acordou. Só funciona no bloco de fora.

> [!atencao] Já vem ligada
>
> Desde a versão 22, o `provideClientHydration()` traz tudo isso, e basta escrever `hydrate`. Para desligar, `withNoIncrementalHydration()`. Em projeto mais antigo, ela pede o `withIncrementalHydration()`.
