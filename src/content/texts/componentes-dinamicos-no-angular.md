> [!definicao]
>
> Um **componente dinâmico** é aquele que você **não escreve no HTML**, porque só se sabe qual será quando o programa está rodando. O Angular oferece o **`NgComponentOutlet`**, no template, e o **`ViewContainerRef`**, no código.

> [!analogia] O videogame de cartucho
>
> O console tem **uma entrada**. Ele não sabe qual jogo você vai pôr. Encaixou o de corrida, vira corrida. Encaixou o de futebol, vira futebol. A entrada é sempre a mesma, e o cartucho decide o resto.

```animacao
videogame-de-cartucho-angular
```

## Um painel que a pessoa monta

A recepção vê a agenda, a veterinária vê os exames, e cada um escolhe a ordem. O servidor manda uma lista de tipos:

```ts blocos.ts
import { Component, input } from '@angular/core';

@Component({ selector: 'app-bloco-agenda', template: `<p>Agenda de {{ dia() }}</p>` })
export class BlocoAgenda {
  readonly dia = input('hoje');
}

@Component({ selector: 'app-bloco-exames', template: `<p>{{ quantidade() }} exames prontos</p>` })
export class BlocoExames {
  readonly quantidade = input(0);
}
```

```ts painel.ts
import { NgComponentOutlet } from '@angular/common';
import { Component, input, Type } from '@angular/core';
import { BlocoAgenda, BlocoExames } from './blocos';

export interface Bloco {
  tipo: 'agenda' | 'exames';
  dados?: Record<string, unknown>;
}

const CARTUCHOS: Record<Bloco['tipo'], Type<unknown>> = {
  agenda: BlocoAgenda,
  exames: BlocoExames,
};

@Component({
  selector: 'app-painel',
  imports: [NgComponentOutlet],
  template: `
    @for (bloco of blocos(); track bloco.tipo) {
      <ng-container *ngComponentOutlet="cartuchos[bloco.tipo]; inputs: bloco.dados" />
    }
  `,
})
export class Painel {
  readonly blocos = input.required<Bloco[]>();
  protected readonly cartuchos = CARTUCHOS;
}
```

Com `[{ tipo: 'exames', dados: { quantidade: 3 } }, { tipo: 'agenda' }]`, o painel mostra “3 exames prontos” e “Agenda de hoje”. Para um bloco novo, basta uma linha no dicionário.

O **`Type<unknown>`** é o tipo de “uma classe de componente qualquer”. Os `inputs` são um objeto comum. O preço está aí: o compilador **não confere** se os nomes batem.

## Criar pelo código

Quando a criação depende de uma **ação**, como um clique que empilha avisos:

```ts avisos.ts
import { Component, ComponentRef, input, inputBinding, output, outputBinding, viewChild, ViewContainerRef } from '@angular/core';

@Component({
  selector: 'app-aviso-solto',
  template: `{{ texto() }} <button type="button" (click)="fechado.emit()">Fechar</button>`,
})
export class AvisoSolto {
  readonly texto = input.required<string>();
  readonly fechado = output<void>();
}

@Component({
  selector: 'app-avisos',
  template: `
    <button type="button" (click)="avisar('Consulta marcada')">Avisar</button>
    <ng-container #lugar />
  `,
})
export class Avisos {
  private readonly lugar = viewChild.required('lugar', { read: ViewContainerRef });

  protected avisar(texto: string) {
    const aviso: ComponentRef<AvisoSolto> = this.lugar().createComponent(AvisoSolto, {
      bindings: [
        inputBinding('texto', () => texto),
        outputBinding('fechado', () => aviso.destroy()),
      ],
    });
  }
}
```

O **`ViewContainerRef`** é o lugar da página onde se pode inserir. O `inputBinding` recebe uma **função**, e por isso um signal passado ali mantém o componente em dia. O que foi criado some com `destroy()`, ou junto com o pai.

## Qual caminho

| Situação | Use |
| --- | --- |
| Dois a cinco casos conhecidos | [@switch](/conceitos/switch-no-angular) |
| Lista de tipos que cresce ou vem de fora | `NgComponentOutlet` com dicionário |
| Componente pesado, que pode demorar a chegar | [@defer](/conceitos/defer-no-angular) |
| Janelas, menus e dicas flutuantes | O [CDK](/conceitos/angular-cdk), que cuida de posição e foco |
| Criar em resposta a uma ação | `ViewContainerRef` |

> [!nao] Usar por elegância
>
> O que está escrito no HTML é conferido, encontrado na busca e fácil de ler. Só abra mão disso quando houver ganho.

> [!atencao] O texto não vira componente
>
> Não dá para receber `"BlocoAgenda"` do servidor e desenhar por esse nome: na montagem, os nomes das classes são encurtados. O dicionário é a ponte segura, e ainda decide o que pode ou não ser aberto.
