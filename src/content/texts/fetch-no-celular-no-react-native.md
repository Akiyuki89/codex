> [!definicao]
>
> O **`fetch`** é a função que faz um pedido pela internet e devolve a resposta. É a mesma do navegador. No Expo ela vem pronta, sem importar nada, e é feita pelo próprio pacote do Expo por cima da rede do sistema.

> [!analogia] O pedido pelo interfone
>
> Você toca o interfone da portaria e pede um pacote. Se **ninguém atende**, o problema é a linha. Se o porteiro atende e diz “não chegou nada”, a linha funcionou: a **resposta** é que foi não. E o 101 do seu interfone é o 101 do **seu** prédio. Discar “portaria” na casa de outra pessoa chama outra portaria.

```animacao
interfone-rn
```

## O primeiro pedido

```ts buscar-barracas.ts
export type Barraca = { id: string; nome: string };

const API = process.env.EXPO_PUBLIC_API ?? 'https://api.feirinha.app';

export async function buscarBarracas(sinal?: AbortSignal): Promise<Barraca[]> {
  const resposta = await fetch(`${API}/barracas`, { signal: sinal });
  if (!resposta.ok) throw new Error(`O servidor respondeu ${resposta.status}`);
  return resposta.json();
}
```

- **`await fetch`** espera alguém atender. Só dá erro quando **não há resposta**: sem rede, endereço errado, servidor fora do ar.
- **`resposta.ok`** é o porteiro dizendo sim ou não. Um 404 ou um 500 **não** viram erro sozinhos: sem essa linha, a tela trata a página de erro como lista.
- **`EXPO_PUBLIC_API`** vem do arquivo `.env`, para trocar de servidor sem mexer no código. Tudo que começa com `EXPO_PUBLIC_` vai **dentro** do aplicativo e pode ser lido: nunca ponha senha ali.

## Mostrar na tela

```tsx lista-de-barracas.tsx
import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { buscarBarracas, type Barraca } from './buscar-barracas';

export function ListaDeBarracas() {
  const [barracas, setBarracas] = useState<Barraca[] | null>(null);
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    const controle = new AbortController();
    buscarBarracas(controle.signal)
      .then(setBarracas)
      .catch(() => {
        if (!controle.signal.aborted) setFalhou(true);
      });
    return () => controle.abort();
  }, []);

  if (falhou) return <Text role="alert">Não conseguimos carregar as barracas.</Text>;
  if (!barracas) return <Text>Carregando…</Text>;
  return barracas.map((barraca) => <Text key={barraca.id}>{barraca.nome}</Text>);
}
```

O **`AbortController`** desliga o interfone quando a pessoa sai da tela. É bom escrever isto uma vez, para entender. No aplicativo de verdade, o [TanStack Query](/conceitos/tanstack-query-no-react-native) faz tudo isso e guarda a resposta.

> [!atencao] O nome do erro engana
>
> Na web, um pedido cancelado dá um erro de nome `AbortError`. No `fetch` do Expo, vem um `FetchError`, com a mensagem `fetch failed: …`, e `erro.name` é só `Error`. Um `if` copiado da web nunca é verdadeiro. Pergunte ao **sinal**: `sinal.aborted`.

## “Network request failed” no primeiro dia

A API roda no seu computador, em `http://localhost:3333`. No navegador funciona. No celular, não.

É o interfone do outro prédio. Para o celular, `localhost` é **ele mesmo**, e nele não há servidor nenhum.

| Onde o aplicativo está | O endereço do seu computador |
| --- | --- |
| Simulador do iPhone | `http://localhost:3333`, porque divide a rede do Mac |
| Emulador do Android | `http://10.0.2.2:3333` |
| Celular de verdade, no mesmo Wi-Fi | `http://192.168.0.12:3333`, o IP do computador |

O IP muda quando o roteador quer. Durante o desenvolvimento, dá para usar o mesmo endereço de onde o Expo já serve o código:

```ts src/endereco-da-api.ts
import Constants from 'expo-constants';

export function enderecoDaApi() {
  const publicado = process.env.EXPO_PUBLIC_API;
  if (publicado) return publicado;

  const computador = Constants.expoConfig?.hostUri?.split(':')[0];
  if (!computador) throw new Error('Defina EXPO_PUBLIC_API.');
  return `http://${computador}:3333`;
}
```

Ainda não atende? O servidor pode estar ouvindo só a própria máquina: suba-o em `0.0.0.0`. Depois, olhe o firewall do computador e se o Wi-Fi é o de **visitantes**, que isola os aparelhos.

## Três diferenças em relação ao navegador

> [!nao] O http sem “s” na loja
>
> O Android, desde a versão 9, e o iPhone **bloqueiam** endereço sem cifra. No desenvolvimento há uma exceção, e por isso o defeito só aparece no aplicativo publicado. A saída é ter `https` no servidor, e não ligar a permissão.

> [!sim] Não há CORS
>
> O aplicativo não é uma página de um site, e nenhum [CORS](/conceitos/cors-no-express) o barra. Isso também quer dizer que o seu servidor não está protegido por ele: qualquer programa pode chamar a sua API.

> [!sim] Cookies existem, e atrapalham
>
> Eles são guardados pelo sistema e somem em momentos difíceis de prever. Em aplicativo, prefira mandar um [token](/conceitos/guardar-e-renovar-tokens-no-react-native) no cabeçalho.

## Mandar uma foto

```ts enviar-foto.ts
import { File } from 'expo-file-system';

export async function enviarFoto(endereco: string, uri: string) {
  const formulario = new FormData();
  formulario.append('foto', new File(uri));

  const resposta = await fetch(endereco, { method: 'POST', body: formulario });
  if (!resposta.ok) throw new Error(`O servidor respondeu ${resposta.status}`);
}
```

Tutoriais antigos passam um objeto `{ uri, name, type }`. O `fetch` do Expo **não aceita** esse formato e responde `Unsupported FormDataPart implementation`. Use o `File`. E não escreva o cabeçalho `Content-Type` à mão: ele leva um separador que só o `fetch` conhece.

Para um vídeo grande, com barra de progresso, veja [arquivos e compartilhamento](/conceitos/arquivos-e-compartilhamento-no-react-native).

> [!atencao] A rede do celular não é a sua
>
> No elevador ela some, no ônibus ela engasga, no hotel ela responde com uma **página de login** no lugar do JSON. Todo pedido precisa de um plano para demorar e para falhar. É o assunto de [erros, novas tentativas e tempo limite](/conceitos/erros-novas-tentativas-e-tempo-limite-no-react-native).
