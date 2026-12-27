> [!definicao]
>
> O **`@for`** repete um pedaço do template para **cada item** de uma lista. O **`track`**, obrigatório, diz qual campo **identifica** cada item, para o Angular reconhecê-lo quando a lista mudar.

> [!analogia] A chamada da escola
>
> A professora não chama “o terceiro da fila”. Chama pelo **número de matrícula**. Se alguém troca de lugar, ela sabe quem se mexeu e não confunde os cadernos. O `track` é a matrícula. A posição na fila muda; a matrícula, não.

```animacao
chamada-da-escola-angular
```

## Repetir

```ts lista-de-pets.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-lista-de-pets',
  template: `
    <ul>
      @for (pet of pets(); track pet.id) {
        <li>{{ $index + 1 }}. {{ pet.nome }}</li>
      } @empty {
        <li>Nenhum paciente hoje.</li>
      }
    </ul>
    <button type="button" (click)="inverter()">Inverter</button>
    <button type="button" (click)="pets.set([])">Esvaziar</button>
  `,
})
export class ListaDePets {
  protected readonly pets = signal([
    { id: 7, nome: 'Pipoca' },
    { id: 9, nome: 'Mingau' },
    { id: 12, nome: 'Farofa' },
  ]);

  protected inverter() {
    this.pets.update((lista) => [...lista].reverse());
  }
}
```

O **`@empty`** aparece no lugar da lista quando não há itens. Sem um `@if` por fora.

## Por que o track importa

Ao inverter a lista, o Angular tem duas saídas: apagar tudo e desenhar de novo, ou **mover** o que já existe. Com `track pet.id`, ele move. Isso guarda o que a pessoa digitou, onde está o foco e a animação em curso.

| Escreva | Quando |
| --- | --- |
| `track pet.id` | Sempre que houver um identificador. É o caso normal |
| `track nome` | Lista de textos ou números **sem repetição** |
| `track $index` | Lista fixa, que nunca muda de ordem nem perde itens |

> [!nao] track $index em lista que muda
>
> Se você apaga o primeiro item, o segundo “vira” o primeiro. O texto digitado num campo daquela linha passa para o vizinho.

## Informações de cada volta

Dentro do bloco existem variáveis prontas: **`$index`** (posição, a partir de zero), **`$count`** (total), **`$first`**, **`$last`**, **`$even`** e **`$odd`**.

```ts agenda-do-dia.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-agenda-do-dia',
  template: `
    @for (sala of salas(); track sala.nome; let s = $index) {
      <h3>{{ sala.nome }}</h3>
      @for (hora of sala.horas; track hora; let ultima = $last) {
        <span>{{ s + 1 }}.{{ $index + 1 }} às {{ hora }}{{ ultima ? '.' : ', ' }}</span>
      }
    }
  `,
})
export class AgendaDoDia {
  protected readonly salas = signal([
    { nome: 'Sala azul', horas: ['9h', '10h'] },
    { nome: 'Sala verde', horas: ['14h'] },
  ]);
}
```

O `let s = $index` dá outro nome à posição de fora. Sem isso, o `$index` do bloco de dentro a esconderia.

## Filtrar e ordenar

O `@for` não tem `break` nem `continue`. Prepare a lista **antes**, com um [computed](/conceitos/computed-no-angular):

```ts pacientes-ativos.ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-pacientes-ativos',
  template: `@for (pet of ativos(); track pet.id) {<p>{{ pet.nome }}</p>}`,
})
export class PacientesAtivos {
  protected readonly pets = signal([
    { id: 1, nome: 'Rex', ativo: false },
    { id: 2, nome: 'Mingau', ativo: true },
    { id: 3, nome: 'Farofa', ativo: true },
  ]);
  protected readonly ativos = computed(() =>
    this.pets()
      .filter((p) => p.ativo)
      .sort((a, b) => a.nome.localeCompare(b.nome)),
  );
}
```

## Se esquecer o track

O projeto não monta, e a mensagem é clara: `@for loop must have a "track" expression`.

> [!atencao] Dois itens com o mesmo track
>
> O Angular avisa no console, durante o desenvolvimento, com o código **NG0955**, e a lista pode se comportar mal. Se o servidor manda identificadores repetidos, combine campos: `track pet.id + pet.clinica`.
