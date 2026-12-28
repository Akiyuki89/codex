> [!definicao]
>
> Um **WebSocket** é uma conexão que fica **aberta** entre o aplicativo e o servidor. Os dois falam quando querem, sem um novo pedido. Serve para o que muda **enquanto a pessoa olha**: o pedido, a conversa, o mapa.

> [!analogia] A linha de telefone aberta
>
> Em vez de ligar a cada cinco minutos perguntando “já saiu?”, vocês **deixam a linha aberta**, e a Dona Cida fala quando acontece. Só que você entra no elevador, e a linha cai **sem aviso**: você continua ouvindo silêncio e pensa que não há novidade. Por isso, de tempos em tempos, um pergunta “está aí?”. E, ao religar, a primeira frase é “o que eu perdi?”.

```animacao
linha-aberta-rn
```

O protocolo é o mesmo da web, e a trilha de [WebSocket](/conceitos/conexao-websocket) o explica por inteiro. O difícil no celular é a **linha cair**.

## Preciso mesmo?

| O que você quer | Use |
| --- | --- |
| O pedido mudar de “separando” para “pronto”, com a tela aberta | Perguntar a cada 15 segundos resolve |
| Conversa, mapa andando, leilão | WebSocket |
| O servidor fala, e o aplicativo só ouve | [SSE](/conceitos/sse-no-express), com o `fetch` do Expo, que lê a resposta aos poucos |
| Avisar com o aplicativo **fechado** | [Notificação push](/conceitos/notificacoes-locais-e-push-no-react-native). Só ela |

Perguntar de tempos em tempos é menos bonito e quebra muito menos. No [TanStack Query](/conceitos/tanstack-query-no-react-native), é uma linha: `refetchInterval: 15_000`.

## Uma linha que se cuida

```ts src/linha.ts
export type Situacao = 'ligando' | 'aberta' | 'caiu';

type Opcoes = {
  abrir: () => WebSocket;
  aoReceber: (mensagem: unknown) => void;
  aoMudar: (situacao: Situacao) => void;
  silencio?: number;
  espera?: (tentativa: number) => number;
};

const crescente = (tentativa: number) => Math.min(1000 * 2 ** tentativa, 30_000) * (0.5 + Math.random() / 2);

export function criarLinha({ abrir, aoReceber, aoMudar, silencio = 30_000, espera = crescente }: Opcoes) {
  let soquete: WebSocket | null = null;
  let tentativa = 0;
  let religar: ReturnType<typeof setTimeout> | undefined;
  let vigia: ReturnType<typeof setTimeout> | undefined;

  const vigiar = () => {
    clearTimeout(vigia);
    vigia = setTimeout(cair, silencio);
  };

  function largar() {
    clearTimeout(vigia);
    clearTimeout(religar);
    const antigo = soquete;
    soquete = null;
    antigo?.close();
  }

  function cair() {
    largar();
    aoMudar('caiu');
    religar = setTimeout(ligar, espera(tentativa++));
  }

  function ligar() {
    if (soquete) return;
    clearTimeout(religar);
    aoMudar('ligando');
    const este = abrir();
    soquete = este;
    vigiar();

    este.onopen = () => {
      if (soquete !== este) return;
      tentativa = 0;
      vigiar();
      aoMudar('aberta');
    };
    este.onmessage = ({ data }) => {
      if (soquete !== este) return;
      vigiar();
      if (data !== 'ping') aoReceber(JSON.parse(String(data)));
    };
    este.onclose = () => {
      if (soquete === este) cair();
    };
  }

  return { ligar, desligar: largar };
}
```

- **`cair`** religa sozinha, esperando 1, 2, 4 segundos, até 30, com [um sorteio](/conceitos/erros-novas-tentativas-e-tempo-limite-no-react-native).
- **`vigiar`** é o “está aí?”. O servidor manda um `ping` a cada 15 segundos. Passou 30 em silêncio, a linha **morreu**, mesmo que o sistema ainda diga que está aberta. É o que acontece ao trocar o Wi-Fi pelo 4G.
- **`soquete !== este`** ignora a linha velha. Ela pode avisar que fechou **depois** de a nova já estar aberta.

## Ligar com a tela, desligar com o bolso

Em segundo plano, o sistema corta a conexão em alguns segundos. Não lute: desligue por conta própria e religue na volta.

```ts src/use-pedido-ao-vivo.ts
import { useQueryClient } from '@tanstack/react-query';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { AppState } from 'react-native';
import { z } from 'zod';
import { criarLinha, type Situacao } from '@/linha';

const Mudanca = z.object({ pedido: z.string(), estado: z.enum(['separando', 'pronto', 'entregue']) });

export function usePedidoAoVivo(id: string, endereco: string) {
  const cliente = useQueryClient();
  const [situacao, setSituacao] = useState<Situacao>('ligando');

  useFocusEffect(
    useCallback(() => {
      const chave = ['pedidos', id];
      const linha = criarLinha({
        abrir: () => new WebSocket(`${endereco}/pedidos/${id}`),
        aoReceber: (mensagem) => {
          const lida = Mudanca.safeParse(mensagem);
          if (lida.success) cliente.setQueryData(chave, lida.data);
        },
        aoMudar: (agora) => {
          setSituacao(agora);
          if (agora === 'aberta') void cliente.invalidateQueries({ queryKey: chave });
        },
      });

      if (AppState.currentState === 'active') linha.ligar();
      const escuta = AppState.addEventListener('change', (estado) => {
        if (estado === 'active') linha.ligar();
        if (estado === 'background') linha.desligar();
      });

      return () => {
        escuta.remove();
        linha.desligar();
      };
    }, [cliente, endereco, id]),
  );

  return situacao;
}
```

A linha mais importante é a do **`invalidateQueries`**. Toda vez que a conexão abre, o aplicativo busca o pedido **inteiro** pelo caminho comum. É o “o que eu perdi?”. O WebSocket não guarda recado: o que foi dito com a linha caída não será repetido.

Assim, a verdade mora em um lugar só, o cache do TanStack Query. O WebSocket apenas o adianta. Se a linha nunca abrir, por causa de uma rede de hotel, a tela ainda funciona.

Testamos contra um servidor de verdade, derrubando a conexão no meio:

```text O que aconteceu
ligando
aberta     recebeu separando
caiu       o servidor fechou
ligando
aberta     recebeu pronto
```

## Quem está ligando?

No navegador, um WebSocket não aceita cabeçalhos. No React Native, aceita, em um terceiro parâmetro: `new WebSocket(url, null, { headers: { Authorization: … } })`. Não ponha o token no endereço: endereço vai para registros de servidor. As outras formas estão em [autenticação no WebSocket](/conceitos/autenticacao-no-websocket).

> [!sim] Mostre quando a linha caiu
>
> “Reconectando…”, discreto, no alto. Sem isso, a pessoa confia em um dado parado.

> [!nao] Uma linha por tela
>
> Cinco telas montadas, cinco conexões, e a bateria indo embora. Ligue pelo **foco**, como aqui, ou tenha uma só para o aplicativo.

> [!nao] Manter a linha viva em segundo plano
>
> O iPhone não deixa, e o Android cobra caro. Para acordar a pessoa, mande um push.

> [!atencao] Funciona no escritório
>
> No Wi-Fi da mesa, a linha fica aberta o dia todo e nada disto parece necessário. Teste como a pessoa usa: ligue o modo avião por dez segundos, bloqueie a tela por cinco minutos, saia do Wi-Fi andando. Se nas três vezes a tela terminar certa, está pronto.
