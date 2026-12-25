## Ler é query, mudar é mutation

> [!definicao]
>
> Uma **mutation** cria, altera ou apaga algo no servidor. Diferente da query, ela só roda quando você manda.

```tsx
import { useMutation, useQueryClient } from "@tanstack/react-query";

function NovoProduto() {
  const cliente = useQueryClient();

  const criar = useMutation({
    mutationFn: (nome: string) => criarProduto(nome),
    onSuccess: () => cliente.invalidateQueries({ queryKey: ["produtos"] }),
  });

  return (
    <>
      <button disabled={criar.isPending} onClick={() => criar.mutate("Caderno")}>
        {criar.isPending ? "Salvando…" : "Adicionar"}
      </button>
      {criar.isError && <p role="alert">Não foi possível salvar.</p>}
    </>
  );
}
```

## Invalidar

Depois de criar um produto, a lista guardada está errada. O `invalidateQueries` a marca como velha, e o que estiver na tela é buscado de novo.

```fluxo
mutate: envia ao servidor
onSuccess: deu certo
invalidateQueries: a lista ficou velha
Nova busca: em segundo plano
Tela: mostra o item novo
```

A chave funciona como **prefixo**: `["produtos"]` alcança também `["produtos", "papelaria"]`.

> [!nao] Copiar a resposta para um useState
>
> Aí existem duas listas, e uma vai ficar para trás. Deixe a tela ler sempre da query.

## Atualização otimista

A forma mais simples é mostrar o item enviado enquanto a mutation está em andamento:

```tsx
<ul>
  {produtos.map((produto) => <li key={produto.id}>{produto.nome}</li>)}
  {criar.isPending && <li style={{ opacity: 0.5 }}>{criar.variables}</li>}
</ul>
```

Se falhar, o item provisório some sozinho. Para que ele continue até a lista nova chegar, **devolva** a Promise do `invalidateQueries` no `onSuccess`, como no primeiro exemplo.

Quando várias telas precisam ver a mudança na hora, altere o cache e guarde o valor antigo para desfazer:

```ts
useMutation({
  mutationFn: renomearProduto,
  onMutate: async (novo) => {
    await cliente.cancelQueries({ queryKey: ["produtos"] });
    const anterior = cliente.getQueryData<Produto[]>(["produtos"]);

    cliente.setQueryData<Produto[]>(["produtos"], (lista) =>
      lista?.map((p) => (p.id === novo.id ? { ...p, ...novo } : p)),
    );
    return { anterior };
  },
  onError: (_erro, _novo, contexto) => {
    cliente.setQueryData(["produtos"], contexto?.anterior); // desfaz
  },
  onSettled: () => cliente.invalidateQueries({ queryKey: ["produtos"] }),
});
```

> [!atencao] Mutations não tentam de novo
>
> Por padrão, uma mutation que falha não é repetida, ao contrário das queries. É proposital: repetir um envio pode duplicar um pedido.

## Combina com o resto

O TanStack Query guarda o que é do servidor. Filtros continuam na URL, e o que é só da tela continua no `useState`. O DevTools dele, no pacote `@tanstack/react-query-devtools`, mostra cada chave e se o dado está novo ou velho.
