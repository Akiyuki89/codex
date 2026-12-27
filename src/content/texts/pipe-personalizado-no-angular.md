> [!definicao]
>
> Um **pipe próprio** é uma classe com o decorador **`@Pipe`** e um método chamado **`transform`**. Ele recebe o valor, devolve o texto pronto, e serve em qualquer template do projeto.

> [!analogia] O tradutor simultâneo
>
> O palestrante fala, e o fone de ouvido entrega a frase **na sua língua**. O tradutor não muda o discurso: ele só converte. E se o palestrante ficar parado, o tradutor também fica quieto, sem repetir a última frase.

```animacao
tradutor-simultaneo-angular
```

## Criar

```bash
ng generate pipe idade
```

A CLI cria `idade-pipe.ts`. Este traduz meses em texto:

```ts idade-pipe.ts
import { Pipe, PipeTransform } from '@angular/core';

export function idadePorExtenso(meses: number): string {
  if (meses < 12) return meses === 1 ? '1 mês' : `${meses} meses`;
  const anos = Math.floor(meses / 12);
  return anos === 1 ? '1 ano' : `${anos} anos`;
}

@Pipe({ name: 'idade' })
export class IdadePipe implements PipeTransform {
  transform(meses: number, vazio = 'recém-nascido'): string {
    return meses === 0 ? vazio : idadePorExtenso(meses);
  }
}
```

```ts pacientes.ts
import { Component } from '@angular/core';
import { IdadePipe } from './idade-pipe';

@Component({
  selector: 'app-pacientes',
  imports: [IdadePipe],
  template: `
    <p>Pipoca, {{ 38 | idade }}</p>
    <p>Mingau, {{ 1 | idade }}</p>
    <p>Farofa, {{ 0 | idade: 'nasceu hoje' }}</p>
  `,
})
export class Pacientes {}
```

```text Na tela
Pipoca, 3 anos
Mingau, 1 mês
Farofa, nasceu hoje
```

O **`name`** é o que se escreve depois da barra. O primeiro parâmetro de `transform` é o valor; os outros são as opções depois dos dois-pontos.

## Por que separar a função

A conta mora em `idadePorExtenso`, e o pipe só a chama. Assim um serviço ou um [teste](/conceitos/testar-servicos-no-angular) usa a mesma regra **sem passar por um template**. A documentação oficial recomenda isso, em vez de injetar o pipe numa classe.

## Puro: só trabalha quando muda

Por padrão, um pipe é **puro**: o Angular guarda o último resultado e só chama `transform` outra vez quando a **entrada muda**. Para número e texto, muda o valor. Para lista e objeto, muda a **referência**, ou seja, precisa ser outra lista.

```ts nomes-pipe.ts
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'nomes' })
export class NomesPipe implements PipeTransform {
  transform(pets: readonly { nome: string }[]): string {
    return pets.map((p) => p.nome).join(', ');
  }
}
```

```ts espera.ts
import { Component, signal } from '@angular/core';
import { NomesPipe } from './nomes-pipe';

@Component({
  selector: 'app-espera',
  imports: [NomesPipe],
  template: `
    <p>{{ fila() | nomes }}</p>
    <button (click)="errado()">Mexer na mesma lista</button>
    <button (click)="certo()">Entregar uma lista nova</button>
  `,
})
export class Espera {
  protected readonly fila = signal([{ nome: 'Pipoca' }]);

  protected errado() {
    this.fila().push({ nome: 'Mingau' });
  }

  protected certo() {
    this.fila.update((atual) => [...atual, { nome: 'Farofa' }]);
  }
}
```

O primeiro botão não muda a tela: a lista é a mesma. O segundo muda. É a [mesma regra dos signals](/conceitos/signals-com-objetos-e-listas).

## O pipe impuro

Com `pure: false`, o `transform` roda em **toda** conferência da tela. O próprio Angular usa isso no pipe `async`, que precisa vigiar algo que muda por fora.

> [!nao] Usar `pure: false` para consertar uma lista que não atualiza
>
> Você troca um erro de dado por uma conta repetida sem parar. Entregue uma lista nova.

## Pipe ou computed?

| Situação | Use |
| --- | --- |
| Mesmo formato em muitas telas | Pipe |
| Conta sobre os dados de um componente | [computed](/conceitos/computed-no-angular) |
| Filtrar ou ordenar | computed |

> [!atencao] Um pipe serve no `@for`
>
> Ele pode formatar cada item da lista sem que você crie um computed para cada linha. É o caso em que ele mais ajuda.
