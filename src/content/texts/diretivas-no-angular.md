> [!definicao]
>
> Uma **diretiva** é uma classe que dá **comportamento** a um elemento que já existe. Ela não tem HTML próprio. Você cola um atributo, como `appDestaque`, e o elemento ganha a habilidade.

> [!analogia] A capinha do celular
>
> O celular é o mesmo. A capinha acrescenta uma coisa: proteção, suporte de mesa ou porta-cartão. Você **encaixa** a capinha em qualquer aparelho do tamanho certo, e tira quando quiser. A diretiva é a capinha; o elemento é o celular.

```animacao
capinha-do-celular-angular
```

## Criar uma diretiva

```bash
ng generate directive destaque
```

```ts destaque.ts
import { Directive, input, signal } from '@angular/core';

@Directive({
  selector: '[appDestaque]',
  host: {
    '[style.background-color]': `dentro() ? appDestaque() : ''`,
    '(pointerenter)': 'dentro.set(true)',
    '(pointerleave)': 'dentro.set(false)',
  },
})
export class Destaque {
  readonly appDestaque = input('khaki');
  protected readonly dentro = signal(false);
}
```

O seletor `[appDestaque]` quer dizer “qualquer elemento com esse **atributo**”. O [host](/conceitos/elemento-host-no-angular) liga estilos e eventos à etiqueta, igual ao que você viu nos componentes. O prefixo `app` evita bater com atributos do HTML.

## Usar

```ts agenda.ts
import { Component } from '@angular/core';
import { Destaque } from './destaque';

@Component({
  selector: 'app-agenda',
  imports: [Destaque],
  template: `
    <p [appDestaque]="'lightblue'">Pipoca, 9h</p>
    <p>Mingau, 10h</p>
  `,
})
export class Agenda {}
```

Passe o mouse: só a primeira linha pinta. A entrada tem o **mesmo nome** do seletor, e por isso `[appDestaque]` liga a diretiva e já entrega a cor.

> [!nao] Esquecer o `imports`
>
> Com colchetes, a montagem acusa `NG8002`: a propriedade não existe em `p`. Sem colchetes, o navegador recebe um atributo comum e **nada acontece**, sem aviso.

## Diretiva ou componente?

| Preciso de… | Use |
| --- | --- |
| HTML próprio | [Componente](/conceitos/componentes-no-angular) |
| Um comportamento em elementos variados | Diretiva de atributo |
| Decidir se um trecho existe na tela | [Diretiva estrutural](/conceitos/diretivas-estruturais-no-angular) |

Por dentro, um componente **é** uma diretiva que ganhou template.

## Chegar ao elemento real

Quando `host` não basta, peça o elemento pela injeção:

```ts selecionar-tudo.ts
import { Directive, ElementRef, inject } from '@angular/core';

@Directive({
  selector: 'input[appSelecionarTudo]',
  host: { '(focus)': 'selecionar()' },
})
export class SelecionarTudo {
  private readonly campo: ElementRef<HTMLInputElement> = inject(ElementRef);

  protected selecionar() {
    this.campo.nativeElement.select();
  }
}
```

O seletor `input[…]` restringe a diretiva a campos. Num `<div appSelecionarTudo>`, ela nem liga.

## Embutir diretivas num componente

Se todo botão da clínica precisa do destaque, não peça que cada pessoa lembre do atributo. Use **`hostDirectives`**:

```ts botao-clinica.ts
import { Component } from '@angular/core';
import { Destaque } from './destaque';

@Component({
  selector: 'button[appBotaoClinica]',
  template: `<ng-content />`,
  hostDirectives: [{ directive: Destaque, inputs: ['appDestaque: cor'] }],
})
export class BotaoClinica {}
```

As entradas ficam **escondidas** até você listá-las. Aqui, `appDestaque` passou a se chamar `cor`: `<button appBotaoClinica cor="pink">`. É assim que se monta comportamento por **peças**, em vez de herança.

> [!atencao] Mais que um atributo
>
> Muito do Angular é diretiva: `routerLink` nos links, `[formField]` nos campos e várias peças do CDK. Você já usa capinhas prontas.
