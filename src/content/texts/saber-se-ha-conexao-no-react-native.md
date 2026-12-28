> [!definicao]
>
> **Saber se há conexão** é perguntar ao sistema se o celular está em alguma rede e se ela **leva à internet**. O **NetInfo** responde as duas coisas e avisa quando mudam.

> [!analogia] A biruta do aeroporto
>
> Aquela manga de pano laranja mostra **se há vento** e de onde. O piloto olha antes de pousar. Ela não garante o pouso, porque o vento pode virar no meio. E uma biruta pendurada, mole, pode ser falta de vento ou um galho que a prendeu. Ela **informa**. Quem descobre se dá para pousar é quem pousa.

```animacao
biruta-do-aeroporto-rn
```

## Duas perguntas

```bash
npx expo install @react-native-community/netinfo
```

| Campo | Pergunta | Pode ser |
| --- | --- | --- |
| `isConnected` | Está em uma rede? | sim, não, `null` |
| `isInternetReachable` | A rede leva à internet? | sim, não, `null` |
| `type` | Que rede é? | `wifi`, `cellular`, `none`… |
| `details.isConnectionExpensive` | A pessoa paga por byte? | sim, não |

A diferença aparece no hotel, no avião e no Wi-Fi com o cabo solto: `isConnected` é **sim**, e nada carrega. O NetInfo descobre isso fazendo um pequeno pedido de teste de tempos em tempos.

O **`null`** é “ainda não sei”, comum no primeiro segundo. Trate como “talvez”, ou o aplicativo abre com um aviso de “sem internet” que pisca e some.

## O aviso

```ts src/rede.ts
import type { NetInfoState } from '@react-native-community/netinfo';

export type Rede = 'sem-rede' | 'sem-internet' | 'cara' | 'boa';

export function lerRede({ isConnected, isInternetReachable, details }: NetInfoState): Rede {
  if (isConnected === false) return 'sem-rede';
  if (isInternetReachable === false) return 'sem-internet';
  if (details && 'isConnectionExpensive' in details && details.isConnectionExpensive) return 'cara';
  return 'boa';
}
```

```tsx aviso-de-rede.tsx
import { useNetInfo } from '@react-native-community/netinfo';
import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { lerRede } from '@/rede';

const frases = {
  'sem-rede': 'Sem conexão. Mostrando o que está guardado.',
  'sem-internet': 'Este Wi-Fi está sem internet.',
};

export function AvisoDeRede() {
  const rede = lerRede(useNetInfo());
  const [firme, setFirme] = useState(rede);

  useEffect(() => {
    const espera = setTimeout(() => setFirme(rede), 2000);
    return () => clearTimeout(espera);
  }, [rede]);

  if (firme !== 'sem-rede' && firme !== 'sem-internet') return null;
  return (
    <Text role="status" style={{ backgroundColor: '#5c4813', color: '#fff', padding: 8, textAlign: 'center' }}>
      {frases[firme]}
    </Text>
  );
}
```

Os **dois segundos** existem porque a rede pisca. No elevador, ela some e volta. Um aviso que aparece e desaparece a cada andar cansa mais do que ajuda.

Repare na frase. Ela diz o que **continua** funcionando, e não só o que falta.

## O que fazer com a resposta

> [!sim] Retomar quando voltar
>
> A rede voltou? Esvazie a [fila de ações pendentes](/conceitos/fila-de-acoes-pendentes-no-react-native) e busque de novo. O [TanStack Query](/conceitos/tanstack-query-no-react-native) já faz isso, se você o avisar.

> [!sim] Ser gentil com o pacote de dados
>
> Rede `cara`: não pré-carregue vídeo, e pergunte antes de subir trinta fotos.

> [!nao] `if (!conectado) return` antes de cada pedido
>
> A biruta pode estar presa. O NetInfo diz “sem internet”, o servidor responderia, e o seu aplicativo se recusa a tentar.

> [!nao] Desligar o botão “Salvar”
>
> Aceite, guarde e envie depois. É a ideia do [aplicativo offline primeiro](/conceitos/aplicativo-offline-primeiro-no-react-native).

Entre a pergunta e o pedido passa um instante, e a rede cai exatamente nele. Por isso todo pedido continua precisando de [tempo limite e tratamento de erro](/conceitos/erros-novas-tentativas-e-tempo-limite-no-react-native), com ou sem NetInfo.

## Um teste que combina com você

Por padrão, o pedido de teste vai a um endereço do Google. Uma empresa pode bloquear esse endereço e liberar o seu, e aí o aviso mente. Aponte para o seu servidor:

```ts src/ajustar-rede.ts
import NetInfo from '@react-native-community/netinfo';

NetInfo.configure({
  reachabilityUrl: 'https://api.feirinha.app/saude',
  reachabilityTest: async (resposta) => resposta.status === 204,
  reachabilityLongTimeout: 60_000,
  reachabilityShortTimeout: 5_000,
});
```

O `204` importa. A página de login do Wi-Fi do hotel responde **200** para qualquer endereço. Se o teste aceitasse 200, ela passaria por internet.

O Expo tem também o `expo-network`, com o `useNetworkState`. Ele responde as mesmas duas perguntas e basta para um aviso. O NetInfo ganha pelo teste configurável e pela informação de rede cara.

> [!atencao] O simulador engana
>
> Ele usa a rede do computador, e o modo avião dele não é o de verdade. Teste o “sem internet” em um celular: modo avião, elevador, e um roteador ligado **sem** o cabo. O terceiro é o que quase ninguém testa.
