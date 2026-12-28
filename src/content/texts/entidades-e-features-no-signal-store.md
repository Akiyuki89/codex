> [!definicao]
>
> Quase todo store guarda **uma lista de coisas com id** e um aviso de “carregando”. O **`withEntities`** traz a lista pronta. O **`signalStoreFeature`** permite empacotar o resto e usar em todos.

> [!analogia] O fichário com abas
>
> Num fichário, cada pessoa tem uma ficha com **número**. Para trocar o telefone da Marina, você vai direto à aba 12, sem folhear tudo. E a **capa** do fichário, com data e responsável, é um impresso que se compra pronto e serve para todos.

```animacao
fichario-com-abas-angular
```

## A lista com id

```ts pets-store.ts
import { computed } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods } from '@ngrx/signals';
import { addEntity, removeEntity, setAllEntities, updateEntity, withEntities } from '@ngrx/signals/entities';

export type Pet = { id: number; nome: string; idade: number };

export const PetsStore = signalStore(
  { providedIn: 'root' },
  withEntities<Pet>(),
  withComputed(({ entities }) => ({
    filhotes: computed(() => entities().filter((p) => p.idade < 1)),
  })),
  withMethods((store) => ({
    carregar: (pets: Pet[]) => patchState(store, setAllEntities(pets)),
    incluir: (pet: Pet) => patchState(store, addEntity(pet)),
    aniversario: (id: number) =>
      patchState(store, updateEntity({ id, changes: (p) => ({ idade: p.idade + 1 }) })),
    remover: (id: number) => patchState(store, removeEntity(id)),
  })),
);
```

O store ganha três signals:

| Signal | O que é | Use para |
| --- | --- | --- |
| `entities()` | A lista, na ordem | O `@for` |
| `entityMap()` | Um objeto com o id na chave | Achar um item na hora: `entityMap()[7]` |
| `ids()` | Só os números, na ordem | Saber a ordem |

Guardar por id evita procurar na lista inteira a cada mudança.

> [!nao] `addEntity` com um id que já existe
>
> Ele **não faz nada**: o item antigo fica. Para trocar, use `setEntity`. Para juntar os campos, `upsertEntity`.

Se a chave não se chama `id`, diga qual é: `addEntity(pet, { selectId: (p) => p.chip })`.

## Um bloco seu

O trio “carregando, erro, pronto” aparece em todo store. Empacote:

```ts com-andamento.ts
import { computed } from '@angular/core';
import { signalStoreFeature, withComputed, withState } from '@ngrx/signals';

export type Andamento = 'parado' | 'buscando' | 'pronto' | { erro: string };

export function comAndamento() {
  return signalStoreFeature(
    withState<{ andamento: Andamento }>({ andamento: 'parado' }),
    withComputed(({ andamento }) => ({
      buscando: computed(() => andamento() === 'buscando'),
      erro: computed(() => {
        const a = andamento();
        return typeof a === 'object' ? a.erro : null;
      }),
    })),
  );
}

export const buscando = () => ({ andamento: 'buscando' as const });
export const pronto = () => ({ andamento: 'pronto' as const });
export const falhou = (erro: string) => ({ andamento: { erro } });
```

Um store novo ganha os três com uma linha: `comAndamento()`. Repare no truque do tipo: “buscando” e “erro” **não podem** ser verdade ao mesmo tempo, porque são o mesmo campo.

## Com o tempo no meio

```ts busca-store.ts
import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { catchError, debounceTime, EMPTY, pipe, switchMap, tap } from 'rxjs';
import { buscando, comAndamento, falhou, pronto } from './com-andamento';

export const BuscaStore = signalStore(
  { providedIn: 'root' },
  withState({ nomes: [] as string[] }),
  comAndamento(),
  withMethods((store, http = inject(HttpClient)) => ({
    buscar: rxMethod<string>(
      pipe(
        debounceTime(300),
        tap(() => patchState(store, buscando())),
        switchMap((nome) =>
          http.get<string[]>('/api/nomes', { params: { nome } }).pipe(
            tap((nomes) => patchState(store, { nomes }, pronto())),
            catchError(() => {
              patchState(store, falhou('A busca falhou.'));
              return EMPTY;
            }),
          ),
        ),
      ),
    ),
  })),
);
```

O **`rxMethod`** cria um método que é, por dentro, um fluxo. Você pode chamar `store.buscar('pip')`, ou **ligar um signal** uma vez só, `store.buscar(this.texto)`, e ele busca a cada mudança. O fluxo se encerra sozinho quando o dono morre.

Repare que `patchState` aceita **vários** pedaços de uma vez, e a tela muda uma vez só.

## Medida certa

> [!sim] Um bloco usado por três stores
>
> Andamento, paginação, gravar no `localStorage`.

> [!nao] Um bloco usado por um
>
> É só o mesmo código, um arquivo mais longe.

> [!atencao] Já existe pronto?
>
> Para ler dados e mostrar carregamento, o [httpResource](/conceitos/http-resource-no-angular) já faz o papel do `comAndamento`. Use o store quando a lista **também muda na tela**, item a item.
