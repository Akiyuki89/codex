> [!definicao]
>
> **Bluetooth Low Energy**, ou **BLE**, é o rádio que liga o celular a aparelhos pequenos: balanças, fechaduras, sensores, relógios. Ele troca **mensagens curtas** e gasta tão pouco que uma pilha dura meses. É diferente do Bluetooth **clássico**, de fones e caixas de som, que o próprio sistema cuida e que os pacotes deste artigo não atendem.

> [!analogia] A dança no salão
>
> No salão, você **olha em volta** para ver quem quer dançar. Quem está disposto dá um sinal, de tempos em tempos. Você chega perto e **convida**. Se a resposta é sim, os dois combinam: “sei valsa e samba”. Então dançam. Se alguém se afasta demais no meio do povo, o par **se solta**. Ninguém fez nada errado. É só procurar de novo, convidar de novo e combinar de novo.

```animacao
danca-no-salao-fl
```

## As palavras do assunto

| Palavra | O que é |
| --- | --- |
| **Anúncio** | O sinal curto que o aparelho repete para dizer “estou aqui” |
| **Varredura** (*scan*) | O celular ouvindo os anúncios |
| **Serviço** | Um grupo de assuntos: “ambiente”, “bateria” |
| **Característica** | Um dado dentro do serviço: “umidade” |
| **Notificação** | O aparelho avisa quando o valor muda, sem ninguém perguntar |
| **UUID** | O número que identifica serviços e características |

Os assuntos comuns têm números padronizados, curtos. O serviço de ambiente é o `181a`, e a umidade é a `2a6f`. Quem fabrica algo próprio cria UUIDs longos.

## Qual pacote

Confira a **licença** antes de instalar. O `flutter_blue_plus`, o mais citado nos tutoriais, hoje **exige licença paga** de empresas com fins lucrativos, e isso inclui o período de testes. Este artigo usa o **`universal_ble`**, de licença BSD, livre para uso comercial.

## O que declarar

```xml android/app/src/main/AndroidManifest.xml
<!-- Android 12 em diante -->
<uses-permission
    android:name="android.permission.BLUETOOTH_SCAN"
    android:usesPermissionFlags="neverForLocation" />
<uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />

<!-- Até o Android 11 -->
<uses-permission android:name="android.permission.BLUETOOTH" android:maxSdkVersion="30" />
<uses-permission android:name="android.permission.BLUETOOTH_ADMIN" android:maxSdkVersion="30" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" android:maxSdkVersion="30" />
```

- **`neverForLocation`** declara que a varredura não serve para descobrir onde a pessoa está. Com ela, o Android novo **não** pede localização.
- **Até o Android 11**, pede. Achar aparelhos por perto revela o lugar, e o sistema tratava as duas coisas como uma.

No iPhone, a chave é `NSBluetoothAlwaysUsageDescription`, com a frase que aparece na pergunta.

## Ler os bytes

A sala dos livros raros do Sebinho tem um sensor de umidade. O valor chega como **dois bytes**, e a especificação do Bluetooth diz: umidade é um inteiro sem sinal, em **centésimos de um por cento**, com o byte **menor primeiro**.

Essa conversão é a parte que mais dá erro, e a única que se testa sem aparelho:

```dart ambiente.dart
import 'dart:typed_data';

/// 2A6F: uint16, em centésimos de %. FFFF quer dizer “não sei”.
double? umidade(Uint8List bytes) {
  if (bytes.length < 2) return null;
  final bruto = ByteData.sublistView(bytes).getUint16(0, Endian.little);
  return bruto == 0xFFFF ? null : bruto / 100;
}

/// 2A6E: int16, em centésimos de grau. Tem sinal: faz frio.
double? temperatura(Uint8List bytes) {
  if (bytes.length < 2) return null;
  final bruto = ByteData.sublistView(bytes).getInt16(0, Endian.little);
  return bruto == -0x8000 ? null : bruto / 100;
}
```

```dart
import 'dart:typed_data';

import 'package:flutter_test/flutter_test.dart';

import 'ambiente.dart';

void main() {
  test('conversões', () {
    final u = Uint8List.fromList([0x74, 0x17]);
    print('umidade: ${umidade(u)}%');
    print('ao contrário, daria: ${ByteData.sublistView(u).getUint16(0) / 100}%');
    print('sem leitura: ${umidade(Uint8List.fromList([0xFF, 0xFF]))}');

    final frio = Uint8List.fromList([0xCE, 0xFF]);
    print('temperatura: ${temperatura(frio)} °C');
    print('sem o sinal, daria: ${ByteData.sublistView(frio).getUint16(0, Endian.little) / 100} °C');
  });
}
```

```text
umidade: 60.04%
ao contrário, daria: 297.19%
sem leitura: null
temperatura: -0.5 °C
sem o sinal, daria: 654.86 °C
```

Os dois enganos não dão erro nenhum. Eles dão **números errados**, e por isso o teste com bytes conhecidos vale tanto.

## Achar, conectar, ouvir

```dart sensor_da_sala.dart
import 'dart:async';

import 'package:universal_ble/universal_ble.dart';

import 'ambiente.dart';

const servicoDeAmbiente = '181a';
const caracteristicaDeUmidade = '2a6f';

class SensorDaSala {
  final _umidade = StreamController<double?>.broadcast();
  StreamSubscription<void>? _valores;
  StreamSubscription<void>? _conexao;

  /// `null` quer dizer: sem contato com o sensor.
  Stream<double?> get leituras => _umidade.stream;

  /// Ouve anúncios por alguns segundos e devolve o primeiro que serve.
  Future<BleDevice?> procurar({Duration limite = const Duration(seconds: 8)}) async {
    if (await UniversalBle.getBluetoothAvailabilityState() != AvailabilityState.poweredOn) {
      return null;
    }
    final achado = UniversalBle.scanStream.first;
    await UniversalBle.startScan(
      scanFilter: ScanFilter(withServices: [servicoDeAmbiente]),
    );
    try {
      return await achado.timeout(limite);
    } on TimeoutException {
      return null;
    } finally {
      await UniversalBle.stopScan();
    }
  }

  Future<void> acompanhar(BleDevice sensor) async {
    await _conexao?.cancel();
    _conexao = sensor.connectionStream.listen((conectado) async {
      if (!conectado) return _umidade.add(null);
      // A cada volta: os serviços precisam ser descobertos de novo.
      await sensor.discoverServices();
      final c = await sensor.getCharacteristic(
        caracteristicaDeUmidade,
        service: servicoDeAmbiente,
      );
      await _valores?.cancel();
      _valores = c.onValueReceived.map(umidade).listen(_umidade.add);
      await c.notifications.subscribe();
      _umidade.add(umidade(await c.read()));
    });
    await sensor.connect(autoConnect: true);
  }

  Future<void> encerrar(BleDevice sensor) async {
    await _valores?.cancel();
    await _conexao?.cancel();
    await sensor.disconnect();
    await _umidade.close();
  }
}
```

1. **Bluetooth desligado é um estado, não um erro.** A tela precisa de uma frase para ele. No Android dá para pedir que ligue, com `UniversalBle.enableBluetooth()`. No iPhone, só a pessoa liga.
2. **A varredura tem filtro e fim.** Sem filtro, chega todo fone e toda televisão do prédio. Sem fim, a bateria vai embora, e o Android acaba bloqueando quem insiste.
3. **`connectionStream` manda em tudo.** O que se faz ao conectar é o mesmo que se faz ao **reconectar**. Com `autoConnect`, o sistema tenta de novo quando o aparelho volta ao alcance.
4. **Assinar a notificação** é melhor do que ler a cada segundo: o sensor só fala quando muda, e a pilha dele agradece.

Para ligar outra vez sem varrer, guarde o `deviceId`. No iPhone, esse número é inventado para cada celular: não serve para reconhecer o mesmo sensor em dois aparelhos.

## Cuidados

- **Mensagens têm tamanho.** O básico do BLE leva 20 bytes por vez. Dados maiores pedem um acordo de tamanho (`requestMtu`) ou envio em partes.
- **Uma ordem por vez.** Duas leituras ao mesmo tempo no mesmo aparelho se atrapalham. O pacote as põe em fila, e vale manter assim.
- **Emulador não tem Bluetooth de verdade.** Teste em celular, com o aparelho longe, com a pilha fraca e saindo da sala.
- **Qualquer um pode anunciar um nome.** Para fechadura ou pagamento, o nome não prova nada: exija pareamento e uma senha trocada pelo aplicativo.

> [!sim] Tratar a queda como parte do dia
>
> A tela mostra “sem contato desde 14h32” com o último valor em cinza, e volta sozinha quando a pessoa se aproxima.

> [!nao] Varrer o tempo todo
>
> Uma varredura sem filtro, ligada enquanto o aplicativo estiver aberto. A bateria acaba, e o Android passa a ignorar os pedidos.

> [!atencao] Pergunte se precisa ser Bluetooth
>
> Se o aparelho já fala com o Wi-Fi, ler os dados por um servidor evita permissões, distância e pareamento. BLE compensa quando não há rede por perto.
