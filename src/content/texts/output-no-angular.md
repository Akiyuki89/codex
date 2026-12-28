> [!definicao]
>
> Uma **saída** (*output*) é um **evento criado por você**. O componente filho avisa que algo aconteceu com **`emit()`**, e o pai decide o que fazer.

> [!analogia] O bilhete na agenda
>
> A professora não liga para o trabalho dos pais nem marca o dentista da criança. Ela escreve um **bilhete na agenda**: “Ana está com dor de dente”. Os pais leem e resolvem. O filho avisa, o pai decide. É por isso que o mesmo componente serve em vários lugares.

```animacao
bilhete-na-agenda-angular
```

## Avisar

```ts linha-pet.ts
import { Component, input, output } from '@angular/core';

export interface Pet {
  id: number;
  nome: string;
}

@Component({
  selector: 'app-linha-pet',
  template: `
    {{ pet().nome }}
    <button type="button" (click)="chamado.emit(pet().id)">Chamar</button>
    <button type="button" (click)="fechado.emit()">Fechar</button>
  `,
})
export class LinhaPet {
  readonly pet = input.required<Pet>();
  readonly chamado = output<number>();
  readonly fechado = output<void>();
}
```

O tipo entre `< >` é o do dado que viaja junto. Quando não viaja nada, `void`.

## Escutar

```ts recepcao.ts
import { Component, signal } from '@angular/core';
import { LinhaPet, Pet } from './linha-pet';

@Component({
  selector: 'app-recepcao',
  imports: [LinhaPet],
  template: `
    @for (pet of pets(); track pet.id) {
      <app-linha-pet [pet]="pet" (chamado)="chamar($event)" (fechado)="remover(pet.id)" />
    }
    <p role="status">{{ aviso() }}</p>
  `,
})
export class Recepcao {
  protected readonly pets = signal<Pet[]>([
    { id: 1, nome: 'Pipoca' },
    { id: 2, nome: 'Mingau' },
  ]);
  protected readonly aviso = signal('');

  protected chamar(id: number) {
    const pet = this.pets().find((p) => p.id === id);
    this.aviso.set(`${pet?.nome}, sala 2`);
  }

  protected remover(id: number) {
    this.pets.update((lista) => lista.filter((p) => p.id !== id));
  }
}
```

O **`$event`** é o que foi passado no `emit`. A escrita é a mesma dos [eventos do navegador](/conceitos/eventos-no-angular), de propósito: para o pai, tanto faz.

## O caminho completo

**Descem dados, sobem avisos**

```fluxo
A Recepcao passa um pet para a LinhaPet
A pessoa clica em Chamar
A LinhaPet emite chamado com o número 1
A Recepcao recebe o número e muda o aviso
A tela mostra o novo aviso
```

A linha não sabe o que é “sala 2”. Amanhã, outra tela usa a mesma linha para abrir a ficha do animal.

## Bons nomes

> [!sim] Diga o que aconteceu
>
> `chamado`, `salvo`, `dataEscolhida`.

> [!nao] Repita o navegador
>
> `click` e `change` confundem: a pessoa não sabe se é o evento do HTML ou o seu. E dispense o “on”: `(onSalvo)` soa como “quando ao salvo”.

## Não sobe sozinho

O clique do navegador passa do botão para a `div`, e dela para cima. A saída do Angular **não**: só quem usa o componente a escuta. Se o avô precisa saber, o pai emite outro aviso. Quando isso vira uma corrente de três ou quatro elos, é hora de um [serviço](/conceitos/estado-no-angular).

## Um dado ou um objeto?

Se o aviso leva duas informações, mande um objeto: `output<{ id: number; motivo: string }>()`. O `emit` aceita um valor só.

> [!atencao] O jeito antigo
>
> `@Output() chamado = new EventEmitter<number>()` faz a mesma coisa. Repare que o EventEmitter aceita `emit()` sem valor mesmo quando há um tipo. O `output()` não aceita, e essa cobrança evita um erro comum. A conversão: `ng generate @angular/core:output-migration`.
