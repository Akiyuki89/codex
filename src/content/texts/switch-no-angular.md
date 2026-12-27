> [!definicao]
>
> O **`@switch`** escolhe **um** pedaço entre vários, comparando um valor com cada **`@case`**. Se nenhum combinar, mostra o **`@default`**, quando houver.

> [!analogia] O seletor da máquina de lavar
>
> O botão aponta para **um** programa por vez: algodão, delicado, rápido. Girou, mudou. Ninguém roda dois juntos. E um bom painel tem um desenho para **cada** posição: se surgir um programa novo sem desenho, alguém na fábrica precisa perceber.

```animacao
seletor-da-lavadora-angular
```

## Um caso por situação

```ts situacao-da-consulta.ts
import { Component, signal } from '@angular/core';

type Situacao = 'marcada' | 'em-atendimento' | 'concluida' | 'cancelada';

@Component({
  selector: 'app-situacao-da-consulta',
  template: `
    @let situacao = atual();
    @switch (situacao) {
      @case ('marcada') {
        <p>Chegue dez minutos antes.</p>
      }
      @case ('em-atendimento') {
        <p>Pipoca está com a veterinária.</p>
      }
      @case ('concluida')
      @case ('cancelada') {
        <p>Marque outra quando quiser.</p>
      }
      @default never;
    }
    <button type="button" (click)="atual.set('cancelada')">Cancelar</button>
  `,
})
export class SituacaoDaConsulta {
  protected readonly atual = signal<Situacao>('marcada');
}
```

- A comparação é com **três iguais**: `'1'` e `1` são diferentes.
- **Não há `break`.** Um caso nunca escorre para o seguinte.
- Dois `@case` **seguidos**, sem chaves no primeiro, dividem o conteúdo.

## Cobrar os casos esquecidos

A linha **`@default never;`** é uma promessa: “cobri todos”. Se amanhã alguém acrescentar `'remarcada'` ao tipo e esquecer o template, o projeto **não monta**:

```text
Type '"remarcada"' is not assignable to type 'never'.
```

É a mesma ideia das [uniões discriminadas](/conceitos/unioes-discriminadas) do TypeScript, agora dentro do HTML.

Repare no `@let situacao = atual();`. O compilador só acompanha os casos de uma **variável**. Com `@switch (atual())`, a conferência não funciona, porque cada chamada poderia devolver algo diferente.

## Quando houver um resto

Se o valor vem de fora e pode ser qualquer coisa, use um `@default` com conteúdo:

```ts icone-da-especie.ts
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-icone-da-especie',
  template: `
    @switch (especie()) {
      @case ('cachorro') {
        <span>Au</span>
      }
      @case ('gato') {
        <span>Miau</span>
      }
      @default {
        <span>Outro bicho</span>
      }
    }
  `,
})
export class IconeDaEspecie {
  readonly especie = input('');
}
```

Sem `@default` e sem caso que combine, nada aparece, e nenhum erro é dado.

## @switch ou @if?

| Situação | Use |
| --- | --- |
| Um valor, três ou mais possibilidades | `@switch` |
| Duas possibilidades | `@if` e `@else` |
| Condições sobre coisas diferentes | `@if` e `@else if` |
| Só muda um texto ou uma cor | Um objeto na classe |

Esse último caso é comum. Se cada situação muda apenas uma palavra, um dicionário dispensa o bloco: `{ marcada: 'Marcada', cancelada: 'Cancelada' }[atual()]`, guardado num `computed`.

> [!nao] Faixas de valores
>
> `@case (idade > 10)` compara o valor com `true` ou `false`, e não com a faixa. Para “maior que”, use `@if`.

> [!atencao] Muitos componentes
>
> Se cada caso mostra um componente grande, todos entram no pacote inicial, mesmo os que ninguém abre. Ponha cada um dentro de um [@defer](/conceitos/defer-no-angular), ou escolha a classe pelo código com os [componentes dinâmicos](/conceitos/componentes-dinamicos-no-angular).
