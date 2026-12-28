> [!definicao]
>
> Um signal avisa quando recebe um valor **diferente**. Com objetos e listas, diferente quer dizer **outro objeto**. Mexer por dentro do mesmo não conta. Por isso a regra: em vez de alterar, **crie um novo**.

> [!analogia] A foto da turma
>
> Entrou um aluno novo. Você pode desenhá-lo a caneta na foto antiga, mas quem tem a cópia em casa não vai saber. O certo é **tirar outra foto** e distribuir. O signal entrega fotos: rabiscar a que já saiu não avisa ninguém.

```animacao
foto-da-turma-angular
```

## O erro que todo mundo comete

```ts rabisco.ts
import { computed, signal } from '@angular/core';

const pets = signal(['Pipoca']);
const total = computed(() => pets().length);

console.log(total());
pets().push('Mingau');
console.log(total(), pets().length);
```

```text Saída
1
1 2
```

A lista tem dois nomes, mas o `total` continua em 1. O `push` mexeu **por dentro**, e o signal não ficou sabendo.

## O jeito certo

```ts foto-nova.ts
import { computed, signal } from '@angular/core';

const pets = signal(['Pipoca']);
const total = computed(() => pets().length);

pets.update((lista) => [...lista, 'Mingau']);
console.log(total());
```

```text Saída
2
```

O `[...lista, 'Mingau']` cria **outra** lista, com tudo o que havia e mais um. É a foto nova.

## Receitas para listas

```ts lista-de-tarefas.ts
import { signal } from '@angular/core';

interface Tarefa {
  id: number;
  texto: string;
  feita: boolean;
}

export const tarefas = signal<Tarefa[]>([]);

export function adicionar(tarefa: Tarefa) {
  tarefas.update((lista) => [...lista, tarefa]);
}

export function remover(id: number) {
  tarefas.update((lista) => lista.filter((t) => t.id !== id));
}

export function alternar(id: number) {
  tarefas.update((lista) => lista.map((t) => (t.id === id ? { ...t, feita: !t.feita } : t)));
}

export function ordenar() {
  tarefas.update((lista) => [...lista].sort((a, b) => a.texto.localeCompare(b.texto)));
}
```

| Mexe no original | Cria outra |
| --- | --- |
| `push`, `unshift` | `[...lista, item]`, `[item, ...lista]` |
| `splice` | `filter`, `slice` |
| `lista[2] = x` | `map` |
| `sort`, `reverse` | `[...lista].sort()` |

## Objetos

```ts ficha.ts
import { signal } from '@angular/core';

const ficha = signal({
  nome: 'Pipoca',
  tutor: { nome: 'Marina', telefone: '1111-2222' },
});

ficha.update((f) => ({ ...f, nome: 'Pipoca Maria' }));
ficha.update((f) => ({ ...f, tutor: { ...f.tutor, telefone: '3333-4444' } }));

console.log(ficha().nome, ficha().tutor.nome, ficha().tutor.telefone);
```

```text Saída
Pipoca Maria Marina 3333-4444
```

Repare nos parênteses em volta das chaves: `(f) => ({ … })`. Sem eles, o JavaScript entende as chaves como o corpo da função.

Na segunda mudança, foram copiados **dois níveis**: a ficha e o tutor. Copie cada nível do caminho até o que muda. Se o caminho ficar comprido, é sinal de que cabem dois signals.

## Um grande ou vários pequenos?

> [!sim] Vários signals
>
> Valores que mudam separados: o texto da busca, a página atual, a aba aberta.

> [!sim] Um objeto só
>
> Valores que mudam juntos ou viajam juntos, como uma ficha que vai inteira para o servidor.

> [!atencao] Depois de um evento, o erro se disfarça
>
> O `push` às vezes “funciona”: se ele aconteceu dentro de um `(click)`, o Angular confere aquele componente de qualquer jeito, e a lista aparece certa **ali**. O `computed` e os outros componentes continuam com o valor velho. É por isso que o defeito demora a ser notado.
