> [!definicao]
>
> O **Bluetooth Low Energy**, ou **BLE**, troca pouquíssimos dados gastando quase nada de bateria. É o da balança, do termômetro e da pulseira. O fone de ouvido usa o outro, o clássico, e quem cuida dele é o sistema.

> [!analogia] O convite na roda de dança
>
> No baile, quem quer dançar fica à vista e **acena** de vez em quando. Você olha em volta, acha o par certo e **convida**. Aceito o convite, os dois param de procurar. Primeiro ele conta **o que sabe dançar**. Só então começam. E, se um se afasta demais, a dança acaba: é preciso convidar de novo.

```animacao
convite-na-roda-rn
```

## As palavras

- **Periférico**: o aparelho pequeno, que acena. A balança da Dona Cida.
- **Central**: quem procura e conecta. O celular.
- **Serviço**: um assunto que o aparelho oferece. “Peso”.
- **Característica**: um dado dentro do assunto, que se lê, se escreve ou se **acompanha**.

Serviços e características têm um código, o **UUID**. Os padronizados são curtos: `181d` é balança, e `2a9d`, a medida de peso. Os do fabricante são longos e estão no manual dele.

## Instalar

O Expo não tem uma biblioteca própria. A mais usada é a **`react-native-ble-plx`**, que tem código nativo: ela **não roda no Expo Go**, e pede um [development build](/conceitos/expo-go-e-development-build).

```json app.json (dentro de expo)
{
  "plugins": [
    [
      "react-native-ble-plx",
      {
        "neverForLocation": true,
        "bluetoothAlwaysPermission": "A Feirinha conecta na balança para ler o peso."
      }
    ]
  ]
}
```

O **`neverForLocation`** declara que você não usa a busca para descobrir onde a pessoa está. Sem isso, o Android pede a **localização** junto, porque os aparelhos em volta denunciam o lugar.

## Pedir a permissão

```ts src/bluetooth-liberado.ts
import { PermissionsAndroid, Platform } from 'react-native';

export async function bluetoothLiberado() {
  if (Platform.OS !== 'android') return true;

  const { BLUETOOTH_SCAN, BLUETOOTH_CONNECT, ACCESS_FINE_LOCATION } = PermissionsAndroid.PERMISSIONS;
  const pedidas = Number(Platform.Version) >= 31 ? [BLUETOOTH_SCAN, BLUETOOTH_CONNECT] : [ACCESS_FINE_LOCATION];

  const respostas = await PermissionsAndroid.requestMultiple(pedidas);
  return pedidas.every((nome) => respostas[nome] === 'granted');
}
```

Do Android 12 em diante são duas permissões próprias. Antes, era a localização. No iPhone, a janela aparece sozinha no primeiro uso.

## Entender os bytes

O valor chega em **Base64**, um jeito de escrever bytes como texto. No serviço padrão, o primeiro byte são os avisos, e os dois seguintes, o peso, com o **menor primeiro**:

```ts src/ler-peso.ts
export function lerPeso(base64: string) {
  const bytes = Uint8Array.from(atob(base64), (letra) => letra.charCodeAt(0));
  if (bytes.length < 3) return null;

  const dados = new DataView(bytes.buffer);
  const emLibras = (dados.getUint8(0) & 1) === 1;
  const bruto = dados.getUint16(1, true);

  return emLibras ? Math.round(bruto * 0.01 * 453.592) : bruto * 5;
}
```

O `true` do `getUint16` é o “menor primeiro”. Esquecido, 1,5 kg vira outra coisa, sem erro nenhum. Cada unidade do valor são **5 gramas**. Está tudo na especificação do serviço, e não dá para adivinhar.

## A dança inteira

```tsx src/use-balanca.ts
import { useEffect, useState } from 'react';
import { BleManager, State, type Subscription } from 'react-native-ble-plx';
import { bluetoothLiberado } from './bluetooth-liberado';
import { lerPeso } from './ler-peso';

const PESO = '0000181d-0000-1000-8000-00805f9b34fb';
const MEDIDA = '00002a9d-0000-1000-8000-00805f9b34fb';

const radio = new BleManager();
type Fase = 'procurando' | 'conectada' | 'perdida' | 'sem-permissao' | 'desligado';

export function useBalanca() {
  const [fase, setFase] = useState<Fase>('procurando');
  const [gramas, setGramas] = useState<number | null>(null);

  useEffect(() => {
    let vivo = true;
    let aparelho: string | undefined;
    const escutas: Subscription[] = [];

    const conectar = async (id: string) => {
      try {
        aparelho = id;
        const balanca = await radio.connectToDevice(id, { timeout: 10_000 });
        await balanca.discoverAllServicesAndCharacteristics();
        if (!vivo) return void balanca.cancelConnection();

        setFase('conectada');
        escutas.push(
          balanca.onDisconnected(() => vivo && setFase('perdida')),
          balanca.monitorCharacteristicForService(PESO, MEDIDA, (erro, medida) => {
            if (!erro && medida?.value) setGramas(lerPeso(medida.value));
          }),
        );
      } catch {
        if (vivo) setFase('perdida');
      }
    };

    const procurar = () =>
      radio.startDeviceScan([PESO], null, (erro, achado) => {
        if (erro || !achado || aparelho) return;
        void radio.stopDeviceScan();
        void conectar(achado.id);
      });

    void bluetoothLiberado().then((pode) => {
      if (!vivo) return;
      if (!pode) return setFase('sem-permissao');
      escutas.push(
        radio.onStateChange((estado) => {
          if (estado === State.PoweredOn) void procurar();
          if (estado === State.PoweredOff) setFase('desligado');
        }, true),
      );
    });

    return () => {
      vivo = false;
      void radio.stopDeviceScan();
      for (const escuta of escutas) escuta.remove();
      if (aparelho) void radio.cancelDeviceConnection(aparelho).catch(() => {});
    };
  }, []);

  return { fase, gramas };
}
```

- **Um `BleManager`** no aplicativo inteiro. Dois brigam pelo mesmo rádio.
- **Esperar o `PoweredOn`**. Logo que o aplicativo abre, o rádio ainda está acordando, e a busca falharia.
- **Buscar pelo serviço**, e não por tudo. Um prédio tem dezenas de aparelhos acenando.
- **Parar a busca antes de conectar.** Ela gasta bateria e atrapalha a conexão.
- **`discoverAll…`** é obrigatório. Sem ele, toda leitura falha.
- A **limpeza** solta a balança. Conectada, ela costuma parar de acenar, e ninguém mais a encontra.

> [!sim] Conte com a queda
>
> A pessoa se afasta, a pilha acaba. Mostre “Balança desconectada” com um botão de tentar de novo.

> [!sim] O código de um aparelho muda
>
> No iPhone, o `id` é inventado para cada celular. Não mande para o servidor achando que identifica a balança.

> [!nao] Mandar um arquivo grande
>
> Cada pacote leva de 20 a 500 bytes. Para foto, use o Wi-Fi.

> [!atencao] Qualquer um pode acenar com o mesmo nome
>
> O nome e o serviço que o aparelho anuncia não provam nada. Se o que vem dele decide um preço ou abre uma porta, é preciso **pareamento** com chave, feito pelo fabricante, e conferência do seu lado. Uma balança de verdade para vender também precisa ser homologada.
