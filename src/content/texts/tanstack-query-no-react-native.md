> [!definicao]
>
> O **TanStack Query** guarda no aplicativo as respostas do servidor. Cada uma tem um **nome** e uma **hora**. Quando uma tela pede, ele entrega a guardada **na hora** e, se já passou da validade, busca outra por trás.

> [!analogia] Os potes com data na geladeira
>
> Cada pote tem uma etiqueta: “feijão, terça”. Com fome, você abre a geladeira e **come**, sem esperar a panela. Se a data já passou do que você aceita, põe outro feijão no fogo **enquanto** come. Ninguém cozinha duas panelas porque duas pessoas pediram. E o que ninguém abre há muito tempo vai para o lixo.

```animacao
potes-na-geladeira-rn
```

O uso básico está em [TanStack Query](/conceitos/tanstack-query). Aqui está o que muda no celular.

## A mesma foto em duas telas

```bash
npm install @tanstack/react-query
npx expo install @react-native-community/netinfo
```

```ts src/barracas.ts
import { queryOptions } from '@tanstack/react-query';

export type Barraca = { id: string; nome: string; nota: number };

async function buscar<T>(caminho: string, sinal: AbortSignal): Promise<T> {
  const resposta = await fetch(`https://api.feirinha.app${caminho}`, { signal: sinal });
  if (!resposta.ok) throw new Error(`Resposta ${resposta.status}`);
  return resposta.json();
}

export const barracas = {
  todas: () =>
    queryOptions({
      queryKey: ['barracas'],
      queryFn: ({ signal }) => buscar<Barraca[]>('/barracas', signal),
      staleTime: 60_000,
    }),
  uma: (id: string) =>
    queryOptions({
      queryKey: ['barracas', id],
      queryFn: ({ signal }) => buscar<Barraca>(`/barracas/${id}`, signal),
      staleTime: 60_000,
    }),
};
```

```tsx tela-da-barraca.tsx
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Text, View } from 'react-native';
import { barracas } from '@/barracas';

export function TelaDaBarraca({ id }: { id: string }) {
  const cliente = useQueryClient();
  const { data, isPending, isError, fetchStatus } = useQuery({
    ...barracas.uma(id),
    placeholderData: () => cliente.getQueryData(barracas.todas().queryKey)?.find((b) => b.id === id),
  });

  if (isPending) return <Text>{fetchStatus === 'paused' ? 'Você está sem internet.' : 'Carregando…'}</Text>;
  if (isError && !data) return <Text role="alert">Não conseguimos abrir a barraca.</Text>;

  return (
    <View>
      <Text role="heading">{data.nome}</Text>
      <Text>Nota {data.nota}</Text>
    </View>
  );
}
```

- **`queryOptions`** junta nome, busca e validade. Toda tela que quer aquele dado usa a mesma etiqueta, e os tipos vêm junto.
- **`placeholderData`** é o truque que faz o aplicativo parecer rápido. A lista já trouxe o nome e a nota. Ao tocar, a tela abre **cheia**, e a resposta completa chega depois. É por isso que basta [passar o `id`](/conceitos/parametros-entre-telas-no-react-native).
- **`staleTime`** é a validade: um minuto. O padrão é **zero**, e aí toda visita refaz o pedido.

## Os três avisos

Na web, o navegador avisa que a aba voltou e que a internet caiu. No celular, a biblioteca **não tem como saber**. Uma vez, na raiz, você liga os dois primeiros:

```ts src/avisos-do-query.ts
import NetInfo from '@react-native-community/netinfo';
import { focusManager, onlineManager } from '@tanstack/react-query';
import { AppState } from 'react-native';

export function ligarAvisos() {
  onlineManager.setEventListener((avisar) =>
    NetInfo.addEventListener((rede) => avisar(rede.isConnected ?? true)),
  );

  const escuta = AppState.addEventListener('change', (estado) => {
    focusManager.setFocused(estado === 'active');
  });
  return () => escuta.remove();
}
```

```tsx src/app/_layout.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { ligarAvisos } from '@/avisos-do-query';

const cliente = new QueryClient();

export default function Raiz() {
  useEffect(() => ligarAvisos(), []);

  return (
    <QueryClientProvider client={cliente}>
      <Stack />
    </QueryClientProvider>
  );
}
```

O terceiro é só do celular: a pessoa **voltou à tela**. A tela da pilha não desmontou, então nada dispara sozinho:

```ts src/use-conferir-ao-focar.ts
import { useQueryClient, type QueryKey } from '@tanstack/react-query';
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef } from 'react';

export function useConferirAoFocar(nome: QueryKey) {
  const cliente = useQueryClient();
  const primeira = useRef(true);
  const chave = JSON.stringify(nome);

  useFocusEffect(
    useCallback(() => {
      if (primeira.current) {
        primeira.current = false;
        return;
      }
      void cliente.refetchQueries({ queryKey: JSON.parse(chave) as QueryKey, stale: true, type: 'active' });
    }, [cliente, chave]),
  );
}
```

O **`stale: true`** respeita a validade: foi e voltou em dez segundos, não busca de novo.

## Sem internet

Com o aviso de rede ligado, o pedido nem sai: fica **em pausa**. `isPending` continua verdadeiro, e o `fetchStatus` vale `'paused'`. Sem tratar esse caso, a pessoa vê um “Carregando…” eterno. A tela lá de cima já trata. Quando a rede volta, ele continua sozinho.

| | `isPending` | `fetchStatus` |
| --- | --- | --- |
| Primeira vez, buscando | sim | `fetching` |
| Primeira vez, sem rede | sim | `paused` |
| Tem guardado, conferindo | não | `fetching` |
| Tem guardado, tudo certo | não | `idle` |

O que foi guardado mora na **memória**. Fechou o aplicativo, perdeu. Para gravar no aparelho, veja [aplicativo offline primeiro](/conceitos/aplicativo-offline-primeiro-no-react-native).

## Os padrões que valem conferir

| Opção | Padrão | No celular |
| --- | --- | --- |
| `staleTime` | 0 | Suba: 1 minuto para lista, 1 hora para o que quase não muda |
| `gcTime` | 5 minutos | O tempo de um pote sem ninguém abrir. Suba se a pessoa vai e volta |
| `retry` | 3 | Bom. Não repita **também** por dentro da busca |
| `refetchInterval` | desligado | Se ligar, ele para com o aplicativo em segundo plano. Isso é bom: poupa bateria |

> [!sim] Puxar para atualizar
>
> Ligue ao `refetch` e guarde o “puxando” à parte. Está em [puxar para atualizar](/conceitos/puxar-para-atualizar-e-rolagem-infinita-no-react-native).

> [!nao] Copiar o `data` para um `useState`
>
> São duas verdades. Veja [estado do servidor e estado da tela](/conceitos/estado-do-servidor-e-estado-da-tela-no-react-native).

> [!atencao] Saiu da conta, esvazie a geladeira
>
> O próximo a entrar no mesmo celular veria os pedidos do anterior. No `sair()`, chame `cliente.clear()`. É a linha que mais falta em aplicativo com login.
