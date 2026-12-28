> [!definicao]
>
> A **localização** é uma estimativa de onde o celular está: latitude, longitude e uma **margem de erro**. O sistema a calcula com satélites, antenas e redes Wi-Fi. O **`expo-location`** faz a pergunta e entrega a resposta.

> [!analogia] Três amigos gritando a distância
>
> De olhos vendados em um campo, você ouve três amigos. A Ana grita “cem metros!”, e você está em algum ponto de um **círculo** em volta dela. O Beto grita “oitenta!”: agora sobram dois pontos. O terceiro decide. Se o vento atrapalha, cada distância vem meio errada, e o ponto vira uma **mancha**. Os amigos são os satélites. A mancha é a margem de erro.

```animacao
tres-amigos-gritando-rn
```

## Onde estou

```bash
npx expo install expo-location
```

```ts src/onde-estou.ts
import * as Location from 'expo-location';

export async function ondeEstou() {
  const { granted } = await Location.requestForegroundPermissionsAsync();
  if (!granted) return null;

  const conhecida = await Location.getLastKnownPositionAsync({ maxAge: 5 * 60_000, requiredAccuracy: 500 });
  if (conhecida) return conhecida;

  return Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
}
```

São duas perguntas diferentes:

- **`getLastKnownPositionAsync`**: “onde você **estava** da última vez?”. Responde na hora, e pode ser `null`.
- **`getCurrentPositionAsync`**: “onde você está **agora**?”. Liga os sensores e pode levar vários segundos, ainda mais dentro de um prédio.

Para mostrar as feiras do bairro, a posição de cinco minutos atrás serve muito bem.

## Quanta precisão

| Precisão | Erro | Serve para |
| --- | --- | --- |
| `Lowest`, `Low` | 1 a 3 km | Cidade, clima |
| `Balanced` | 100 m | Feiras por perto |
| `High` | 10 m | Achar a barraca, corrida |
| `Highest`, `BestForNavigation` | O melhor possível | Navegação curva a curva |

O GPS preciso é um dos itens que mais gastam bateria. Comece por `Balanced` e só suba se fizer falta.

A resposta traz `coords.accuracy`, em metros. Com `accuracy: 1800`, desenhar um alfinete exato é **mentira**: desenhe um círculo. Isso acontece muito, porque a pessoa pode liberar só a localização **aproximada**.

## A que distância

A Terra é uma bola, e um grau de longitude encolhe perto dos polos. A conta certa se chama *haversine*:

```ts src/distancia.ts
type Ponto = { latitude: number; longitude: number };

const rad = (graus: number) => (graus * Math.PI) / 180;

export function metros(a: Ponto, b: Ponto) {
  const dLat = rad(b.latitude - a.latitude);
  const dLon = rad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2;

  return 2 * 6_371_000 * Math.asin(Math.sqrt(h));
}

export function dizer(distancia: number) {
  if (distancia < 1000) return `${Math.round(distancia / 50) * 50} m`;
  return `${(distancia / 1000).toFixed(1).replace('.', ',')} km`;
}
```

Do Masp ao Parque Ibirapuera, ela dá **2,9 km**. É em linha reta: a pé, seguindo as ruas, é mais. Diga “a 2,9 km”, e não “a 35 minutos”.

## Acompanhar

```tsx src/use-posicao.ts
import * as Location from 'expo-location';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

export function usePosicao() {
  const [posicao, setPosicao] = useState<Location.LocationObject | null>(null);

  useFocusEffect(
    useCallback(() => {
      let ligado = true;
      let escuta: Location.LocationSubscription | undefined;

      void Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, distanceInterval: 20 },
        setPosicao,
      ).then((nova) => {
        if (ligado) escuta = nova;
        else nova.remove();
      });

      return () => {
        ligado = false;
        escuta?.remove();
      };
    }, []),
  );

  return posicao;
}
```

- **`distanceInterval: 20`** só avisa a cada vinte metros. Parado, não gasta.
- O ouvinte liga e desliga com o **foco** da tela.
- O `ligado` cobre um caso discreto: a pessoa saiu **antes** de a escuta terminar de abrir. Sem ele, o GPS ficaria ligado para sempre.

Só com a tela aberta. Com ela fechada é outro assunto, com outra permissão: [localização em segundo plano](/conceitos/localizacao-em-segundo-plano-no-react-native).

## No mapa

```tsx mapa-das-barracas.tsx
import MapView, { Circle, Marker } from 'react-native-maps';
import type { LocationObject } from 'expo-location';

type Barraca = { id: string; nome: string; latitude: number; longitude: number };
type Props = { barracas: Barraca[]; eu: LocationObject | null; aoTocar: (id: string) => void };

export function MapaDasBarracas({ barracas, eu, aoTocar }: Props) {
  return (
    <MapView
      style={{ flex: 1 }}
      initialRegion={{ latitude: -23.5614, longitude: -46.6559, latitudeDelta: 0.02, longitudeDelta: 0.02 }}>
      {eu && <Circle center={eu.coords} radius={eu.coords.accuracy ?? 50} fillColor="#2f7d4f33" strokeWidth={0} />}
      {barracas.map(({ id, nome, latitude, longitude }) => (
        <Marker key={id} coordinate={{ latitude, longitude }} title={nome} onPress={() => aoTocar(id)} />
      ))}
    </MapView>
  );
}
```

O **`latitudeDelta`** é o zoom: quantos graus cabem na tela. `0.02` são uns 2 quilômetros. Use `initialRegion`, e não `region`, ou o mapa volta para o lugar a cada render, brigando com o dedo.

O **`react-native-maps`** usa o mapa da Apple no iPhone e o do Google no Android. O do Google pede uma **chave**, criada no console deles e posta no `app.json`. Ela vai dentro do aplicativo, então **restrinja** a chave ao seu pacote e à impressão digital do certificado. O Expo tem também o `expo-maps`, mais novo, que no iPhone pede o iOS 17.

> [!nao] Trezentos alfinetes
>
> Cada um é uma view nativa, e o mapa engasga. Agrupe os que estão perto, ou mostre só os da região visível.

> [!sim] Um caminho sem GPS
>
> Quem nega a permissão digita o bairro ou o CEP. O mapa funciona igual.

> [!sim] Abrir o aplicativo de mapas
>
> Para traçar rota, não desenhe uma. `Linking.openURL` com o endereço, e a pessoa usa o que já conhece.

> [!atencao] O endereço de casa
>
> A posição de alguém ao longo da semana diz onde ela mora, trabalha e reza. Pela LGPD, é dado pessoal, e revela até o que é sensível. Use no aparelho, mande ao servidor só o necessário, arredonde quando puder e apague depois.
