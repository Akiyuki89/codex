> [!definicao]
>
> **`resource`** é um signal para dados que **chegam depois**. Você diz de que parâmetro ele depende e como buscar. Ele cuida do resto: busca de novo quando o parâmetro muda, cancela o pedido velho e conta em que pé está.

> [!analogia] A senha da padaria
>
> Você pega uma senha, e o painel mostra o andamento: **aguardando**, **pronto** ou **acabou o pão**. Não precisa ficar perguntando no balcão. Mudou de ideia? Pega outra senha, e a antiga **perde a validade**.

```animacao
senha-da-padaria-angular
```

## Buscar a ficha de um pet

```ts ficha.ts
import { Component, input, resource } from '@angular/core';
import { buscarPet } from './api';

@Component({
  selector: 'app-ficha',
  template: `
    @if (pet.hasValue()) {
      <h2>{{ pet.value().nome }}</h2>
    } @else if (pet.error()) {
      <p>Não deu para abrir a ficha.</p>
      <button (click)="pet.reload()">Tentar de novo</button>
    } @else if (pet.isLoading()) {
      <p>Procurando…</p>
    }
  `,
})
export class Ficha {
  readonly id = input.required<number>();

  protected readonly pet = resource({
    params: () => this.id(),
    loader: ({ params: id, abortSignal }) => buscarPet(id, abortSignal),
  });
}
```

```ts api.ts
export interface Pet {
  id: number;
  nome: string;
}

export async function buscarPet(id: number, signal: AbortSignal): Promise<Pet> {
  const resposta = await fetch(`/api/pets/${id}`, { signal });
  if (!resposta.ok) throw new Error(`Erro ${resposta.status}`);
  return resposta.json();
}
```

**`params`** é reativo, como um `computed`. Mudou o `id`, o **`loader`** roda de novo. O **`abortSignal`** avisa o `fetch` para desistir do pedido velho, e assim a resposta atrasada não atropela a nova.

## Em que pé está

| `status()` | Significa | `value()` |
| --- | --- | --- |
| `'idle'` | Nada para buscar | `undefined` |
| `'loading'` | Buscando | `undefined` |
| `'resolved'` | Chegou | O dado |
| `'reloading'` | Buscando de novo o mesmo | O dado anterior |
| `'local'` | Você mudou à mão, com `set` | O que você pôs |
| `'error'` | Falhou | **Lança o erro** |

> [!nao] `pet.value()?.nome` direto no template
>
> No erro, a leitura **lança uma exceção**, e a tela quebra. Pergunte antes com `hasValue()`, que de quebra tira o `undefined` do tipo.

## Não buscar ainda

Se `params` devolver **`undefined`**, o `loader` não roda e o status fica `idle`. É assim que se espera a pessoa escolher algo:

```ts vacinas.ts
import { Component, resource, signal } from '@angular/core';

@Component({
  selector: 'app-vacinas',
  template: `
    <button (click)="escolhido.set(7)">Ver a Pipoca</button>
    <p>{{ vacinas.status() }}: {{ vacinas.value().length }}</p>
  `,
})
export class Vacinas {
  protected readonly escolhido = signal<number | undefined>(undefined);
  protected readonly vacinas = resource({
    params: () => this.escolhido(),
    loader: async ({ params: pet }) => [`raiva do pet ${pet}`, 'múltipla'],
    defaultValue: [],
  });
}
```

O **`defaultValue`** troca o `undefined` por algo que a tela já sabe mostrar.

## Um depois do outro

Se uma busca depende do resultado de outra, use **`chain`**, dentro do `params`:

```ts tutora.ts
import { Component, resource } from '@angular/core';

@Component({ selector: 'app-tutora', template: `{{ tutora.value() ?? 'esperando' }}` })
export class Tutora {
  private readonly pet = resource({ loader: async () => ({ nome: 'Pipoca', tutora: 12 }) });
  protected readonly tutora = resource({
    params: ({ chain }) => chain(this.pet)?.tutora,
    loader: async ({ params: id }) => `tutora ${id}`,
  });
}
```

A segunda espera a primeira. Se a primeira falhar, a segunda também mostra erro, em vez de ficar parada.

## Quando não usar

> [!sim] Ler dados para a tela
>
> De um `fetch`, de um banco no navegador, de qualquer função que devolva Promise.

> [!nao] Gravar
>
> Um `resource` **cancela** o que está no meio. Um pagamento não pode ser cancelado assim. Para gravar, veja [salvar dados](/conceitos/salvar-dados-no-angular).

> [!nao] Guardar em cache entre telas
>
> Ele vive com o componente. Ponha-o num serviço, ou use o [TanStack Query](/conceitos/tanstack-query), que tem versão para Angular.

> [!atencao] Mudar na tela sem ir ao servidor
>
> `pet.value.set(novo)` troca o valor local. O status vira `local`, e a próxima mudança de parâmetro busca outra vez.
