> [!definicao]
>
> O Angular tem uma escrita própria para **classes** e **estilos**: **`[class.urgente]="…"`** põe ou tira uma classe, e **`[style.width.%]="…"`** define uma medida.

> [!analogia] A roupa conforme o tempo
>
> De manhã você olha pela janela. Chuva? **Capa**. Frio? **Casaco**. Pode ser os dois, e pode ser nenhum. A camiseta você veste sempre. A classe fixa é a camiseta. As ligadas a uma condição são a capa e o casaco.

```animacao
roupa-do-tempo-angular
```

## Uma classe por condição

```ts linha-da-fila.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-linha-da-fila',
  template: `
    <p class="linha" [class.urgente]="urgente()" [class.atendido]="atendido()">Pipoca</p>
    <button type="button" (click)="urgente.set(true)">É urgente</button>
  `,
  styles: `
    .linha {
      padding: 0.5rem;
    }
    .urgente {
      border-left: 4px solid crimson;
    }
    .atendido {
      opacity: 0.6;
    }
  `,
})
export class LinhaDaFila {
  protected readonly urgente = signal(false);
  protected readonly atendido = signal(false);
}
```

A classe `linha` fica sempre. As outras entram e saem conforme o dado. O `class` comum e os colchetes **se somam**, sem um apagar o outro.

## Várias de uma vez

O **`[class]`** aceita texto, lista ou objeto:

```ts selo-de-plano.ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-selo-de-plano',
  template: `
    <span class="selo" [class]="aparencia()">{{ plano() }}</span>
    <span [class]="['selo', 'plano-' + plano()]">{{ plano() }}</span>
  `,
})
export class SeloDePlano {
  protected readonly plano = signal<'basico' | 'ouro'>('ouro');
  protected readonly vencido = signal(true);

  protected readonly aparencia = computed(() => ({
    destaque: this.plano() === 'ouro',
    vencido: this.vencido(),
  }));
}
```

O primeiro `span` fica com `selo destaque vencido`. O segundo, com `selo plano-ouro`.

## Estilo direto, com unidade

```ts barra-de-peso.ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-barra-de-peso',
  template: `
    <div class="barra" [style.width.%]="porcentagem()" [style.height.px]="8"></div>
    <div [style]="{ '--cor-da-raca': cor() }">Usa a variável no CSS</div>
  `,
})
export class BarraDePeso {
  protected readonly peso = signal(12);
  protected readonly ideal = signal(16);
  protected readonly cor = signal('teal');
  protected readonly porcentagem = computed(() => (this.peso() / this.ideal()) * 100);
}
```

A unidade vai no nome: **`.px`**, **`.%`**, **`.rem`**. O valor continua sendo um número. A segunda linha passa uma [variável CSS](/conceitos/variaveis-css), e o arquivo de estilo decide onde usá-la.

## Classe ou estilo?

> [!sim] Classe
>
> Sempre que os valores possíveis são **conhecidos**: urgente, ativo, vencido. O visual fica no CSS, junto do resto.

> [!sim] Estilo
>
> Quando o valor **nasce do dado**: a largura de uma barra, a posição de um marcador.

> [!nao] Cores no TypeScript
>
> `[style.color]="urgente() ? 'red' : 'black'"` esconde o visual na lógica. Amanhã alguém muda o tema e não acha essa linha.

## E o ngClass?

Projetos antigos usam as diretivas **`[ngClass]`** e **`[ngStyle]`**. Elas continuam funcionando, mas pedem um import, custam um pouco mais e fazem quase a mesma coisa. O guia oficial recomenda `[class]` e `[style]`. Há um conversor:

```bash
ng generate @angular/core:ngclass-to-class
ng generate @angular/core:ngstyle-to-style
```

> [!atencao] Mudou o objeto e nada aconteceu
>
> O `[class]` compara o objeto **novo com o antigo**. Se você altera uma propriedade por dentro, é o mesmo objeto, e ele não vê diferença. Crie outro, como faz o `computed` acima.
