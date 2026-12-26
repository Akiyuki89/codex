> [!definicao]
>
> O **DataLoader** é uma biblioteca pequena que **junta** (*batching*) vários pedidos de um item em uma busca só e **guarda** o resultado durante a requisição.

> [!analogia] O colega que passa anotando
>
> "Vou à padaria, alguém quer algo?" Ele espera um instante, junta os pedidos, faz **uma viagem** e entrega para cada um o que é seu.

## Vendo funcionar

```animacao
o-loader-junta-os-pedidos
```

```bash
npm install dataloader
```

```ts loaders.ts
import DataLoader from "dataloader";

interface Autor {
  id: string;
  nome: string;
}

export function criarLoaders(banco: Banco) {
  return {
    autorPorId: new DataLoader<string, Autor | null>(async (ids) => {
      const autores: Autor[] = await banco.query(
        "SELECT id, nome FROM autores WHERE id = ANY($1)",
        [ids],
      );
      const porId = new Map(autores.map((autor) => [autor.id, autor]));
      return ids.map((id) => porId.get(id) ?? null);
    }),
  };
}

export type Loaders = ReturnType<typeof criarLoaders>;
```

O resolver continua simples, pedindo **um**:

```ts
const resolvers = {
  Livro: {
    autor: (livro: { autorId: string }, _args: unknown, { loaders }: Contexto) =>
      loaders.autorPorId.load(livro.autorId),
  },
};
```

## As duas regras da função

A resposta precisa ter **o mesmo tamanho** e **a mesma ordem** dos ids.

| Chegou | Banco devolveu | Você devolve |
| --- | --- | --- |
| `[3, 1, 9]` | autores 1 e 3 | `[autor3, autor1, null]` |

> [!nao] Devolver direto o que veio do banco
>
> O banco não garante a ordem e **omite** quem não existe. O tamanho errado dá erro na hora. A ordem errada é pior: cada livro ganha o autor **de outro**, em silêncio.

## Um para muitos

Para "livros de cada autor", devolva uma **lista por id**:

```ts
const livrosPorAutor = new DataLoader<string, Livro[]>(async (autorIds) => {
  const livros = await buscarLivrosDosAutores(autorIds);
  const grupos = Map.groupBy(livros, (livro) => livro.autorId);
  return autorIds.map((id) => grupos.get(id) ?? []);
});
```

## Métodos úteis

| Método | Para quê |
| --- | --- |
| `load(id)` | Pedir um |
| `loadMany(ids)` | Pedir vários |
| `prime(id, valor)` | Guardar algo que você já tem |
| `clear(id)` | Esquecer, depois de alterar |

> [!atencao] Um por requisição
>
> O cache dele não vence nunca. Compartilhado, entrega dado **velho** e dado **de outra pessoa**. Crie no [context](/conceitos/context-no-graphql).
