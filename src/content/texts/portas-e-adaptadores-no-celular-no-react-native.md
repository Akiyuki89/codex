> [!definicao]
>
> Uma **porta** é uma `interface` que diz do que o aplicativo precisa: “onde a pessoa está?”. Um **adaptador** é quem responde, usando algo concreto: o GPS do celular, o navegador ou um valor fixo no teste. A ideia vem da [arquitetura hexagonal](/conceitos/introducao-a-arquitetura-hexagonal).

> [!analogia] O adaptador de viagem
>
> O seu carregador tem uma tomada brasileira. Em Londres, a parede é outra. Você não abre o carregador com uma chave de fenda: põe um **adaptador** no meio. O carregador nunca soube que mudou de país. A tomada do carregador é a **porta**, e quem decide o formato dela é ele. Cada país tem o seu adaptador.

```animacao
tomada-rn
```

## No celular há muitas paredes

GPS, câmera, relógio, vibração, aviso, chave segura. Cada um é uma biblioteca com nomes, erros e permissões próprias. E nenhum deles existe quando o teste roda no computador.

## A porta: com as suas palavras

A Feirinha quer saber qual barraca está mais perto. Do que ela precisa?

```ts src/barracas/aplicacao/onde-estou.ts
export type Ponto = { latitude: number; longitude: number };

export type Posicao =
  | { tipo: 'achada'; ponto: Ponto }
  | { tipo: 'sem-permissao' }
  | { tipo: 'indisponivel' };

export interface OndeEstou {
  agora(): Promise<Posicao>;
}
```

Repare no que **não** está ali: precisão em metros, `coords`, `status === 'granted'`. A porta não descreve o GPS. Descreve a **necessidade**. São três respostas possíveis, e a tela sabe o que mostrar em cada uma.

## O adaptador de verdade

```ts src/barracas/dados/onde-estou-pelo-gps.ts
import * as Location from 'expo-location';
import type { OndeEstou } from '../aplicacao/onde-estou';

export const ondeEstouPeloGps: OndeEstou = {
  async agora() {
    const permissao = await Location.requestForegroundPermissionsAsync();
    if (!permissao.granted) return { tipo: 'sem-permissao' };

    try {
      const recente = await Location.getLastKnownPositionAsync({ maxAge: 60_000 });
      const { coords } = recente ?? (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
      return { tipo: 'achada', ponto: { latitude: coords.latitude, longitude: coords.longitude } };
    } catch {
      return { tipo: 'indisponivel' };
    }
  },
};
```

Este arquivo é o único do projeto que conhece o `expo-location`. O exagero de detalhes (última posição conhecida, precisão, exceção com o GPS desligado) mora aqui e não sai. O assunto em si está em [localização e mapas](/conceitos/localizacao-e-mapas-no-react-native).

## O adaptador de mentira

```ts src/barracas/dados/onde-estou-fixo.ts
import type { OndeEstou, Posicao } from '../aplicacao/onde-estou';

export const ondeEstouFixo = (posicao: Posicao): OndeEstou => ({ agora: async () => posicao });
```

Uma linha. Com ela você testa, faz demonstração e abre a tela “sem permissão” sem mexer nas configurações do aparelho.

## A regra não sabe a diferença

```ts src/barracas/aplicacao/barraca-mais-perto.ts
import type { OndeEstou, Ponto } from './onde-estou';

type Local = { nome: string; ponto: Ponto };

const RAIO_DA_TERRA_EM_KM = 6371;
const radianos = (graus: number) => (graus * Math.PI) / 180;

export function distanciaEmKm(a: Ponto, b: Ponto): number {
  const dLat = radianos(b.latitude - a.latitude);
  const dLon = radianos(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radianos(a.latitude)) * Math.cos(radianos(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * RAIO_DA_TERRA_EM_KM * Math.asin(Math.sqrt(h));
}

export async function barracaMaisPerto(ondeEstou: OndeEstou, barracas: Local[]): Promise<Local | null> {
  const posicao = await ondeEstou.agora();
  if (posicao.tipo !== 'achada') return null;

  const { ponto } = posicao;
  return barracas.toSorted((a, b) => distanciaEmKm(ponto, a.ponto) - distanciaEmKm(ponto, b.ponto))[0] ?? null;
}
```

## Um teste para todos os adaptadores

Um adaptador de mentira só ajuda se ele se comportar **como o de verdade**. O jeito de garantir é escrever o teste uma vez e passar cada um por ele:

```ts src/barracas/dados/onde-estou.contrato.ts
import type { OndeEstou } from '../aplicacao/onde-estou';

type Cenario = { nome: string; criar: (com: 'permissao' | 'sem-permissao') => OndeEstou };

export function conferirContrato({ nome, criar }: Cenario) {
  describe(`OndeEstou: ${nome}`, () => {
    test('com permissão, devolve um ponto no mapa', async () => {
      const posicao = await criar('permissao').agora();
      if (posicao.tipo !== 'achada') throw new Error(`veio ${posicao.tipo}`);
      expect(Math.abs(posicao.ponto.latitude)).toBeLessThanOrEqual(90);
      expect(Math.abs(posicao.ponto.longitude)).toBeLessThanOrEqual(180);
    });

    test('sem permissão, avisa e não estoura', async () => {
      expect(await criar('sem-permissao').agora()).toEqual({ tipo: 'sem-permissao' });
    });
  });
}
```

No arquivo de teste, chame `conferirContrato` uma vez para o fixo e outra para o do GPS, com o `expo-location` simulado. A ideia tem artigo próprio: [testes de contrato](/conceitos/testes-de-contrato).

## Quando criar uma porta

> [!sim] O teste não consegue chegar lá
>
> Relógio, GPS, rede, armazenamento, aviso.

> [!sim] Há chance real de trocar
>
> Serviço de pagamento, mapa, medição de uso.

> [!nao] Uma porta para cada biblioteca
>
> `date-fns` e `zod` rodam em qualquer lugar e não têm lado de fora. Use direto.

> [!nao] Uma porta com o formato da biblioteca
>
> `interface Localizacao { getCurrentPositionAsync(…) }` é a biblioteca com outro nome. Se você trocar de peça, a porta terá de mudar junto.

> [!atencao] O adaptador fica sem teste de verdade
>
> O GPS simulado prova que **o seu código** trata as respostas. Não prova que o aparelho responde assim. Deixe esse arquivo curto, sem regra nenhuma, e confira-o com a mão em um celular real.
