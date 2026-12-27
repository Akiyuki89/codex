> [!definicao]
>
> Uma **entrada** (*input*) é um dado que um componente **recebe de quem o usa**. Ela é declarada na classe com **`input()`** e preenchida no HTML com colchetes.

> [!analogia] A comanda da lanchonete
>
> O garçom anota “sem cebola, bem passado” e leva à cozinha. O cozinheiro **lê** a comanda e prepara. Ele não risca o pedido para trocar por outro. Se algo mudar, quem escreve uma nova comanda é o salão. O pai é o garçom, e o filho é a cozinha.

```animacao
comanda-da-lanchonete-angular
```

## Declarar e preencher

```ts cartao-pet.ts
import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-cartao-pet',
  template: `
    <h2>{{ nome() }}</h2>
    <p>{{ descricao() }}</p>
  `,
})
export class CartaoPet {
  readonly nome = input.required<string>();
  readonly idade = input(0);
  readonly especie = input<'cachorro' | 'gato'>();

  protected readonly descricao = computed(() => {
    const idade = this.idade() === 1 ? '1 ano' : `${this.idade()} anos`;
    return `${this.especie() ?? 'espécie não informada'}, ${idade}`;
  });
}
```

```ts pacientes.ts
import { Component, signal } from '@angular/core';
import { CartaoPet } from './cartao-pet';

@Component({
  selector: 'app-pacientes',
  imports: [CartaoPet],
  template: `
    <app-cartao-pet nome="Pipoca" [idade]="idade()" especie="cachorro" />
    <app-cartao-pet nome="Mingau" />
    <button type="button" (click)="idade.set(idade() + 1)">Aniversário</button>
  `,
})
export class Pacientes {
  protected readonly idade = signal(3);
}
```

Texto fixo dispensa colchetes: `nome="Pipoca"`. Número, booleano, lista ou expressão pedem: `[idade]="3"`.

## As três formas

| Escreva | Se o pai não passar |
| --- | --- |
| `input(0)` | Vale 0 |
| `input<string>()` | Vale `undefined` |
| `input.required<string>()` | O projeto **não monta** |

A mensagem do último caso diz o nome do que falta:

```text
NG8008: Required input 'nome' from component CartaoPet must be specified.
```

> [!sim] Seja exigente
>
> Se o componente não faz sentido sem o dado, use `required`. O erro aparece na sua tela, e não na de quem usa o sistema.

## É um signal

A entrada se lê com parênteses e participa de `computed`, `effect` e tudo o mais. Quando o pai muda o valor, a `descricao` se refaz. Só não há `set`: o dono do dado é o pai.

Para **avisar** o pai, use uma [saída](/conceitos/output-no-angular). Para um valor que os dois editam, existe o [model](/conceitos/model-no-angular). Para começar com o valor do pai e depois seguir sozinho, o [linkedSignal](/conceitos/linked-signal).

## Converter o que chega

No HTML, `compacto` sozinho é um **texto vazio**, que o JavaScript considera falso. As duas conversões prontas resolvem isso:

```ts botao-clinica.ts
import { booleanAttribute, Component, input, numberAttribute } from '@angular/core';

@Component({
  selector: 'app-botao-clinica',
  template: `<button type="button" [class.compacto]="compacto()">{{ rotulo() }} {{ limite() }}</button>`,
})
export class BotaoClinica {
  readonly compacto = input(false, { transform: booleanAttribute });
  readonly limite = input(10, { transform: numberAttribute });
  readonly rotulo = input('', { transform: (v: string) => v.trim() });
}
```

Agora `<app-botao-clinica compacto limite="5" />` funciona como as pessoas esperam: `true` e o número 5. O `transform` deve ser uma função que só converte, sem consultar nada de fora.

## Nomes

- Evite nomes que o HTML já usa, como `title`, `id` ou `hidden`. Um `title="Pipoca"` também criaria a dica amarela do navegador.
- Não use prefixo: `nome`, e não `appNome`.

> [!nao] Ler a entrada cedo demais
>
> No construtor, a entrada obrigatória ainda não chegou. A montagem recusa: `NG8118`, “is a required `input` and does not have a value in this context”. Use `computed`, `effect` ou o template, que leem na hora certa.

> [!atencao] O jeito antigo
>
> Muito código usa `@Input() nome = ''`, sem parênteses na leitura. Continua funcionando. Para converter um projeto: `ng generate @angular/core:signal-input-migration`.
