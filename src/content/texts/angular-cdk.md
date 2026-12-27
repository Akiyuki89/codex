> [!definicao]
>
> O **CDK** (*Component Dev Kit*) é uma caixa de **comportamentos** prontos: rolagem virtual, arrastar e soltar, camadas flutuantes, foco preso. Ele não traz visual nenhum. O [Angular Material](/conceitos/angular-material) é construído sobre ele.

> [!analogia] O chassi do carro
>
> Motor, freio e direção, montados e testados, sem carroceria. Você põe por cima o que quiser: um furgão, um esportivo, um food truck. Quem compra um chassi não quer reinventar o freio, e também não quer o carro de todo mundo.

```animacao
chassi-do-carro-angular
```

## Instalar

```bash
ng add @angular/cdk
```

Quem já tem o Angular Material tem o CDK.

## Dez mil linhas sem travar

Pôr dez mil linhas na tela deixa o navegador lento, mesmo que só vinte apareçam. A **rolagem virtual** cria só as visíveis e as reaproveita enquanto você rola:

```ts historico.ts
import { ScrollingModule } from '@angular/cdk/scrolling';
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-historico',
  imports: [ScrollingModule],
  template: `
    <cdk-virtual-scroll-viewport itemSize="48" class="janela">
      <p *cdkVirtualFor="let c of consultas()">{{ c }}</p>
    </cdk-virtual-scroll-viewport>
  `,
  styles: `
    .janela {
      height: 480px;
    }
    p {
      height: 48px;
      margin: 0;
    }
  `,
})
export class Historico {
  protected readonly consultas = signal(
    Array.from({ length: 10_000 }, (_, i) => `Consulta ${i + 1}`),
  );
}
```

O `itemSize` é a altura de **uma** linha, em pixels, e todas precisam ter essa altura.

> [!nao] Esquecer a `height` da janela
>
> Ela fica com zero de altura, e a lista parece vazia. É a causa quase certa de “não aparece nada”.

> [!nao] Rolagem virtual numa lista de 50
>
> A busca do navegador, o Ctrl+F, não acha o que não está desenhado. Só use quando a lentidão existir. Muitas vezes, paginar é melhor.

## Arrastar e soltar

```ts prioridade.ts
import { CdkDrag, CdkDragDrop, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-prioridade',
  imports: [CdkDrag, CdkDropList],
  template: `
    <ol cdkDropList (cdkDropListDropped)="soltar($event)">
      @for (pet of fila(); track pet) {
        <li cdkDrag>{{ pet }}</li>
      }
    </ol>
  `,
})
export class Prioridade {
  protected readonly fila = signal(['Pipoca', 'Mingau', 'Farofa']);

  soltar(evento: Pick<CdkDragDrop<string[]>, 'previousIndex' | 'currentIndex'>) {
    this.fila.update((atual) => {
      const nova = [...atual];
      moveItemInArray(nova, evento.previousIndex, evento.currentIndex);
      return nova;
    });
  }
}
```

O `moveItemInArray` altera a lista que recebe, e por isso trabalhamos numa **cópia**.

> [!nao] Só arrastar
>
> Quem usa teclado não consegue. Ofereça também botões de “subir” e “descer”.

## O resto da caixa

| Pacote | Para quê |
| --- | --- |
| `overlay` | Menus e dicas que flutuam sobre a página, sem serem cortados |
| `a11y` | Prender foco, [anunciar mensagens](/conceitos/acessibilidade-no-angular) |
| `layout` | `BreakpointObserver`: saber o tamanho da tela no código |
| `clipboard` | Copiar para a área de transferência |
| `text-field` | Caixa de texto que cresce sozinha |
| `testing` | A base dos [harnesses](/conceitos/harnesses-no-angular) |

> [!nao] `BreakpointObserver` só para mudar o visual
>
> O CSS com `@media` faz isso sem JavaScript. Use o serviço quando a **lógica** muda, como trocar uma tabela por cartões.

## Antes do CDK, o navegador

O HTML ganhou peças que antes pediam biblioteca: [`<dialog>`](/conceitos/elemento-dialog) prende o foco sozinho, e o atributo `popover` cria um menu flutuante. Se elas resolvem, são a opção mais leve.

> [!atencao] CDK, Aria ou Material?
>
> Material: pronto, com visual. [Aria](/conceitos/angular-aria): padrões de acessibilidade completos, sem visual. CDK: mecanismos soltos para montar o seu. Os três podem viver no mesmo projeto.
