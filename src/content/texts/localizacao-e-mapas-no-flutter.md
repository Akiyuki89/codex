> [!definicao]
>
> **Localização** é o par de números, **latitude e longitude**, que diz onde o celular está. **Mapa** é a figura em que esses números viram um ponto. São dois recursos separados: dá para calcular a distância até a biblioteca sem mostrar mapa algum, e dá para mostrar o mapa do bairro sem saber onde a pessoa está.

> [!analogia] O amigo perdido no telefone
>
> Um amigo liga: “Estou perdido”. Você não vê onde ele está. Ele **descreve**: “perto de uma praça grande”. Já ajuda, mas serve para meia dúzia de ruas. Depois ele lê a placa: “Rua das Acácias, 200”. Agora sim. Às vezes ele demora a achar uma placa, e às vezes prefere **não dizer a rua**, só o bairro. Com o que ele der, você ajuda como puder.

```animacao
amigo-perdido-fl
```

## O que declarar

```xml android/app/src/main/AndroidManifest.xml
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
```

```xml ios/Runner/Info.plist
<key>NSLocationWhenInUseUsageDescription</key>
<string>Para mostrar qual ponto de retirada fica mais perto de você.</string>
```

- **`COARSE`** é a posição **aproximada**, na casa de um quarteirão ou mais. **`FINE`** é a precisa.
- Quem quer a precisa declara **as duas**. Do Android 12 em diante, a janela do sistema deixa a pessoa escolher “aproximada” mesmo quando pedimos a precisa. O iPhone oferece a mesma escolha.
- Para “qual biblioteca fica mais perto”, a aproximada **basta**. Peça só ela, e mais gente aceita.

## Perguntar a posição

O pacote **`geolocator`** cuida do pedido e da resposta. Há quatro finais possíveis, e cada um pede uma tela diferente. Uma [classe sealed](/conceitos/classes-sealed-em-dart) os deixa explícitos:

```dart onde_estou.dart
import 'dart:async';

import 'package:geolocator/geolocator.dart';

sealed class Resposta {
  const Resposta();
}

final class Aqui extends Resposta {
  const Aqui(this.latitude, this.longitude, {required this.margem});

  final double latitude;
  final double longitude;

  /// Raio, em metros, em que a pessoa pode estar.
  final double margem;
}

final class LocalizacaoDesligada extends Resposta {
  const LocalizacaoDesligada();
}

final class SemPermissao extends Resposta {
  const SemPermissao({required this.deVez});
  final bool deVez;
}

final class Demorou extends Resposta {
  const Demorou();
}

Future<Resposta> ondeEstou() async {
  if (!await Geolocator.isLocationServiceEnabled()) return const LocalizacaoDesligada();

  var permissao = await Geolocator.checkPermission();
  if (permissao == LocationPermission.denied) {
    permissao = await Geolocator.requestPermission();
  }
  if (permissao == LocationPermission.denied) return const SemPermissao(deVez: false);
  if (permissao == LocationPermission.deniedForever) return const SemPermissao(deVez: true);

  try {
    final p = await Geolocator.getCurrentPosition(
      locationSettings: const LocationSettings(
        accuracy: LocationAccuracy.low,
        timeLimit: Duration(seconds: 10),
      ),
    );
    return Aqui(p.latitude, p.longitude, margem: p.accuracy);
  } on TimeoutException {
    final ultima = await Geolocator.getLastKnownPosition();
    if (ultima == null) return const Demorou();
    return Aqui(ultima.latitude, ultima.longitude, margem: ultima.accuracy);
  }
}
```

- **O serviço pode estar desligado** no aparelho inteiro. Isso não é permissão negada: a saída é `Geolocator.openLocationSettings()`.
- **`timeLimit`** é obrigatório na prática. Dentro de um prédio, a espera pode não terminar nunca.
- **`accuracy: low`** responde antes e gasta menos bateria. Reserve `high` para quem está andando com o mapa na mão.
- **`p.accuracy`** é a margem de erro, em metros. Com margem de 2.000, escrever “a 340 m de você” seria inventar.

## A distância

O cálculo não precisa de rede nem de mapa. Ele considera a curva da Terra e devolve metros **em linha reta**, não pelas ruas:

```dart pontos.dart
import 'package:geolocator/geolocator.dart';

typedef Ponto = ({String nome, double latitude, double longitude});

const pontos = <Ponto>[
  (nome: 'Sebinho da Praça', latitude: -23.5505, longitude: -46.6333),
  (nome: 'Banca do Mercado', latitude: -23.5417, longitude: -46.6294),
  (nome: 'Escola Azul', latitude: -23.5614, longitude: -46.6559),
];

List<(Ponto, double)> porPerto(double latitude, double longitude) => [
  for (final p in pontos)
    (p, Geolocator.distanceBetween(latitude, longitude, p.latitude, p.longitude)),
]..sort((a, b) => a.$2.compareTo(b.$2));

/// Arredonda conforme a margem: não promete mais do que sabe.
String distanciaEscrita(double metros, {required double margem}) {
  if (metros < margem) return 'aqui perto';
  if (metros < 1000) return '${(metros / 50).round() * 50} m';
  return '${(metros / 1000).toStringAsFixed(1).replaceFirst('.', ',')} km';
}
```

```dart
import 'package:flutter_test/flutter_test.dart';

import 'pontos.dart';

void main() {
  test('ordena e escreve', () {
    for (final margem in [20.0, 1500.0]) {
      print('margem de ${margem.round()} m');
      for (final (ponto, metros) in porPerto(-23.5480, -46.6360)) {
        print('  ${ponto.nome}: ${distanciaEscrita(metros, margem: margem)}');
      }
    }
  });
}
```

```text
margem de 20 m
  Sebinho da Praça: 400 m
  Banca do Mercado: 950 m
  Escola Azul: 2,5 km
margem de 1500 m
  Sebinho da Praça: aqui perto
  Banca do Mercado: aqui perto
  Escola Azul: 2,5 km
```

Com a posição aproximada, os dois primeiros empatam em “aqui perto”. É menos preciso, e é verdade.

### Acompanhar o movimento

`getPositionStream` avisa a cada mudança. O **`distanceFilter`** diz quantos metros a pessoa precisa andar para valer um aviso, e é ele que poupa a bateria:

```dart acompanhar.dart
import 'package:geolocator/geolocator.dart';

Stream<Position> caminhada() => Geolocator.getPositionStream(
  locationSettings: const LocationSettings(
    accuracy: LocationAccuracy.high,
    distanceFilter: 25,
  ),
);
```

Cancele a [inscrição](/conceitos/streams-em-dart) quando a tela sair. Enquanto houver alguém ouvindo, o GPS fica ligado.

## Mostrar o mapa

| | `flutter_map` | `google_maps_flutter` |
| --- | --- | --- |
| O que é | Desenhado em Flutter puro | O mapa nativo do Google, [encaixado na tela](/conceitos/telas-nativas-dentro-do-flutter) |
| De onde vem o mapa | Do servidor de mapas que você escolher | Do Google |
| Chave e cobrança | Depende do servidor | Exige chave e conta com faturamento |
| Bom para | Pontos em um bairro, mapas próprios | Trânsito, rotas, vista da rua |

O mapa do Sebinho mostra três pontos de retirada. Fica com o `flutter_map`:

```dart mapa.dart
import 'package:flutter_map/flutter_map.dart';
import 'package:latlong2/latlong.dart';
import 'package:material_ui/material_ui.dart';

import 'pontos.dart';

class MapaDosPontos extends StatelessWidget {
  const MapaDosPontos({super.key, required this.enderecoDoMapa, required this.aoTocar});

  /// Vem da configuração, para trocar de servidor sem publicar versão nova.
  final String enderecoDoMapa;
  final ValueChanged<Ponto> aoTocar;

  @override
  Widget build(BuildContext context) => FlutterMap(
    options: const MapOptions(
      initialCenter: LatLng(-23.5505, -46.6333),
      initialZoom: 14,
    ),
    children: [
      TileLayer(
        urlTemplate: enderecoDoMapa,
        userAgentPackageName: 'br.com.exemplo.sebinho',
      ),
      MarkerLayer(
        markers: [
          for (final p in pontos)
            Marker(
              point: LatLng(p.latitude, p.longitude),
              width: 48,
              height: 48,
              alignment: Alignment.topCenter,
              child: IconButton(
                tooltip: p.nome,
                icon: const Icon(Icons.location_on, size: 40),
                onPressed: () => aoTocar(p),
              ),
            ),
        ],
      ),
      SimpleAttributionLayer(
        builder: (context) => const Text('© colaboradores do OpenStreetMap'),
      ),
    ],
  );
}
```


- O mapa é um mosaico de **ladrilhos**: quadradinhos de imagem, baixados conforme a pessoa arrasta. `{z}`, `{x}` e `{y}`, no endereço, são o zoom e a posição de cada um.
- **`userAgentPackageName`** identifica o aplicativo para o servidor. Sem ele, o acesso pode ser bloqueado.
- **O crédito é obrigatório**, visível, sem se esconder atrás de um botão.

> O servidor público do OpenStreetMap (`tile.openstreetmap.org`) é mantido por doações. Ele **proíbe** baixar regiões inteiras para usar sem internet, pede que o endereço possa ser trocado sem atualização do aplicativo, e não garante funcionamento. Para um aplicativo com muita gente, contrate um servidor de ladrilhos.

Com o Google, o desenho muda pouco. A chave vai no manifesto do Android e no `AppDelegate` do iPhone, e precisa ser [restrita ao seu aplicativo](/conceitos/chaves-que-nao-podem-ir-no-aplicativo-no-flutter) no painel do Google:

```dart mapa_google.dart
import 'package:google_maps_flutter/google_maps_flutter.dart';

final mapa = GoogleMap(
  initialCameraPosition: const CameraPosition(target: LatLng(-23.5505, -46.6333), zoom: 14),
  markers: {
    const Marker(
      markerId: MarkerId('praca'),
      position: LatLng(-23.5505, -46.6333),
      infoWindow: InfoWindow(title: 'Sebinho da Praça'),
    ),
  },
  myLocationButtonEnabled: false,
);
```

## Com o aplicativo fechado

Localização em segundo plano é outra categoria. Pede uma **segunda** permissão (`ACCESS_BACKGROUND_LOCATION` no Android, “Sempre” no iPhone), concedida só depois da primeira, e uma justificativa às lojas. O Sebinho não precisa dela, e a maioria dos aplicativos também não.

> Do Android 17 (API 37) em diante, quando o aplicativo mirar essa versão, a Google Play passa a exigir o **botão de localização do sistema** de quem só usa a posição em momentos isolados. O Flutter 3.50 ainda mira a API 36. Acompanhe antes de subir.

## Cuidados

- **Sem localização, ainda há aplicativo.** Ofereça a busca por bairro ou por CEP.
- **Latitude vem antes.** Muitos serviços e o formato GeoJSON usam a ordem contrária, longitude primeiro. Ponto no meio do oceano costuma ser isso.
- **Posição é dado pessoal.** Calcule a distância no aparelho e não envie as coordenadas ao servidor, se não precisar. Veja [privacidade e LGPD](/conceitos/privacidade-e-lgpd-no-aplicativo-no-flutter).

> [!sim] Pedir a aproximada
>
> Para achar o ponto mais perto, o bairro resolve. A resposta vem antes, gasta menos e a pessoa aceita com mais facilidade.

> [!nao] Esperar sem limite
>
> Uma roda girando para sempre porque a pessoa está no subsolo. Dez segundos, a última posição conhecida e, por fim, a busca por bairro.

> [!atencao] A posição de ontem
>
> `getLastKnownPosition` pode devolver onde a pessoa estava horas atrás. O campo `timestamp` diz de quando é. Confira antes de usar para algo além de centralizar o mapa.
