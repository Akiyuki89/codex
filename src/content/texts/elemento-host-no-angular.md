> [!definicao]
>
> O **elemento host** (hospedeiro) é a **própria etiqueta** do componente na página: `<app-aviso>`. O template fica **dentro** dela. Para mexer na etiqueta em si, use a propriedade **`host`** do `@Component`.

> [!analogia] A fachada da loja
>
> Lá dentro, você arruma prateleiras, balcão e luz: é o template. Mas o letreiro, a cor da porta e a campainha da entrada ficam **na fachada**. Quem passa na rua só vê isso. O `host` é onde se cuida da fachada.

```animacao
fachada-da-loja-angular
```

## Quem é o host

Você escreve `<app-aviso>` e o Angular põe o template ali dentro:

```html
<app-aviso>
  <p>Vacina vencida.</p>
</app-aviso>
```

O `<p>` é do template. O `<app-aviso>` é o host, e nenhum HTML do seu template o alcança.

## Ligar coisas à etiqueta

```ts aviso.ts
import { Component, input, signal } from '@angular/core';

@Component({
  selector: 'app-aviso',
  template: `<p>{{ texto() }}</p>`,
  styles: `
    :host {
      display: block;
      padding: 1rem;
    }
    :host(.grave) {
      border-left: 4px solid crimson;
    }
  `,
  host: {
    class: 'aviso',
    '[class.grave]': 'grave()',
    '[attr.role]': `grave() ? 'alert' : 'status'`,
    '[hidden]': 'fechado()',
    '(document:keydown.escape)': 'fechado.set(true)',
  },
})
export class Aviso {
  readonly texto = input.required<string>();
  readonly grave = input(false);
  protected readonly fechado = signal(false);
}
```

É a mesma escrita do template, em forma de objeto:

| Chave | Faz |
| --- | --- |
| `class: 'aviso'` | Classe fixa |
| `'[class.grave]'` | Classe por condição |
| `'[attr.role]'` | Atributo calculado |
| `'(click)'` | Evento na própria etiqueta |
| `'(document:keydown.escape)'` | Evento em qualquer lugar da página |

Os valores são **textos** com a expressão. O compilador confere os tipos deles também.

## O display que ninguém espera

O navegador trata uma etiqueta desconhecida como **`inline`**, igual a um `<span>`. Por isso `width` e margens verticais parecem não funcionar num componente recém-criado. O **`:host { display: block; }`** resolve, e é uma linha quase obrigatória.

## Transformar um elemento comum

O seletor não precisa ser uma etiqueta nova. Pode ser um **atributo** num elemento que já existe:

```ts botao.ts
import { Component, input } from '@angular/core';

@Component({
  selector: 'button[appBotao]',
  template: `<ng-content />`,
  host: { '[class]': `'botao botao-' + tipo()` },
})
export class Botao {
  readonly tipo = input<'principal' | 'discreto'>('principal');
}
```

```ts uso-do-botao.ts
import { Component } from '@angular/core';
import { Botao } from './botao';

@Component({
  selector: 'app-uso-do-botao',
  imports: [Botao],
  template: `<button appBotao type="submit" tipo="discreto">Agendar</button>`,
})
export class UsoDoBotao {}
```

> [!sim] Atributo sobre o elemento nativo
>
> O `<button>` continua sendo um botão de verdade: foco, teclado, `disabled` e envio de formulário funcionam de graça.

> [!nao] Um `<app-botao>` com um botão dentro
>
> Quem usa teria de repassar `type`, `disabled` e tudo o mais, um por um.

## Se os dois definirem

Quando quem usa o componente liga a mesma classe ou estilo que o `host`, **vence quem usa**. Faz sentido: a loja tem um padrão, mas o dono do prédio dá a palavra final.

> [!atencao] HostBinding e HostListener
>
> Os decoradores `@HostBinding()` e `@HostListener()` fazem o mesmo, espalhados pela classe. A documentação oficial os mantém apenas por compatibilidade e pede o `host`.
