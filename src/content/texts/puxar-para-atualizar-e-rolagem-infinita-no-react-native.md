> [!definicao]
>
> **Puxar para atualizar** (*pull to refresh*) é arrastar a lista para baixo, no topo, para buscar o que há de novo. **Rolagem infinita** é buscar mais itens quando a pessoa **se aproxima do fim**. São os dois movimentos de quase todo aplicativo com lista.

> [!analogia] O balde no poço
>
> Ninguém tira a água do poço inteira. Desce o balde, sobe **um tanto**, usa, desce de novo. Três cuidados: não jogar **outro balde** enquanto o primeiro sobe; perceber quando ele volta **vazio** e parar; e, se a corda escapou, **tentar outra vez**, em vez de achar que o poço secou.

```animacao
balde-no-poco-rn
```

## O que o servidor precisa mandar

Uma página de itens e um jeito de pedir a próxima. O melhor é um **cursor**, um marcador do tipo “continue depois deste”:

```json Resposta
{
  "itens": [{ "id": "p21", "nome": "Couve" }, { "id": "p22", "nome": "Mel" }],
  "proximo": "p22"
}
```

Na última página, `proximo` é `null`. A numeração (`pagina=2`) também funciona, com um defeito: se um produto novo entra no topo, tudo desce uma posição, e a página 2 **repete** o último da 1.

## O hook

```ts use-paginas.ts
import { useCallback, useEffect, useRef, useState } from 'react';

export type Pagina<T> = { itens: T[]; proximo: string | null };
type Fase = 'parado' | 'atualizando' | 'mais' | 'erro';

export function usePaginas<T extends { id: string }>(buscar: (cursor: string | null) => Promise<Pagina<T>>) {
  const [itens, setItens] = useState<T[]>([]);
  const [fase, setFase] = useState<Fase>('mais');
  const cursor = useRef<string | null>(null);
  const acabou = useRef(false);
  const ocupado = useRef(false);

  const carregar = useCallback(
    async (doInicio: boolean) => {
      if (ocupado.current || (acabou.current && !doInicio)) return;
      ocupado.current = true;
      setFase(doInicio ? 'atualizando' : 'mais');

      try {
        const pagina = await buscar(doInicio ? null : cursor.current);
        cursor.current = pagina.proximo;
        acabou.current = pagina.proximo === null;
        setItens((antes) => semRepetir(doInicio ? pagina.itens : [...antes, ...pagina.itens]));
        setFase('parado');
      } catch {
        setFase('erro');
      } finally {
        ocupado.current = false;
      }
    },
    [buscar],
  );

  useEffect(() => {
    void carregar(false);
  }, [carregar]);

  return { itens, fase, atualizar: () => carregar(true), maisUma: () => carregar(false) };
}

function semRepetir<T extends { id: string }>(itens: T[]) {
  return [...new Map(itens.map((item) => [item.id, item])).values()];
}
```

As três referências cuidam dos três cuidados do balde:

- **`ocupado`** segura o segundo balde. É uma *ref*, e não estado, porque dois avisos podem chegar **antes** do próximo desenho, e os dois leriam o estado antigo.
- **`acabou`** percebe o balde vazio.
- A fase **`erro`** não mexe no cursor. A próxima tentativa pede **a mesma página**.

## A tela

```tsx catalogo-sem-fim.tsx
import { ActivityIndicator, FlatList, Pressable, Text } from 'react-native';
import { usePaginas, type Pagina } from './use-paginas';

type Produto = { id: string; nome: string };

export function CatalogoSemFim({ buscar }: { buscar: (cursor: string | null) => Promise<Pagina<Produto>> }) {
  const { itens, fase, atualizar, maisUma } = usePaginas(buscar);

  return (
    <FlatList
      testID="catalogo"
      data={itens}
      renderItem={({ item }) => <Text>{item.nome}</Text>}
      refreshing={fase === 'atualizando'}
      onRefresh={atualizar}
      onEndReached={() => {
        if (fase !== 'erro') void maisUma();
      }}
      onEndReachedThreshold={0.5}
      ListFooterComponent={<Rodape fase={fase} aoTentar={maisUma} />}
    />
  );
}

function Rodape({ fase, aoTentar }: { fase: string; aoTentar: () => void }) {
  if (fase === 'mais') return <ActivityIndicator accessibilityLabel="Buscando mais" />;
  if (fase === 'erro') {
    return (
      <Pressable role="button" onPress={aoTentar}>
        <Text>Não deu. Tentar de novo</Text>
      </Pressable>
    );
  }
  return null;
}
```

- **`onRefresh`** com **`refreshing`** ligam o gesto de puxar. A rodinha do sistema aparece sozinha.
- **`onEndReachedThreshold={0.5}`** pede para avisar quando falta **meia tela** para o fim. O padrão é 2 telas. Mais cedo, a pessoa nunca espera; mais tarde, gasta menos internet.
- Depois de um erro, a lista **não insiste sozinha**. Sem isso, um servidor fora do ar recebe um pedido a cada movimento do dedo.

> [!nao] A rodinha de cima em toda busca
>
> Ela é a resposta ao gesto da pessoa. Se `refreshing` fica verdadeiro também na primeira carga ou em uma atualização automática, a lista desce sozinha e assusta. Por isso há a fase `atualizando`, separada de `mais`.

## Rolagem infinita ou botão?

> [!sim] Infinita para passear
>
> Catálogo, fotos, notícias. A pessoa não procura nada em especial.

> [!nao] Infinita para achar
>
> Pedidos antigos e resultados de busca pedem filtro e data. E o que estiver **embaixo** de uma lista sem fim, como “Fale conosco”, nunca será alcançado.

No projeto real, esse hook já vem pronto e testado: o `useInfiniteQuery` do [TanStack Query](/conceitos/tanstack-query-no-react-native) faz tudo isso e ainda guarda as páginas. Escrever uma vez à mão serve para entender o que ele resolve.

> [!atencao] Voltou do detalhe e a lista está no topo?
>
> Em uma [pilha](/conceitos/pilha-abas-e-gaveta-no-react-native), a tela de trás continua montada, e a rolagem fica onde estava. Se ela volta ao começo, alguém está recriando a lista: uma `key` que muda, ou uma rodinha que toma o lugar da lista toda vez que a tela ganha foco.
