> [!definicao]
>
> Um **código de barras** e um **QR code** guardam texto em forma de desenho. O de barras leva uns poucos números. O QR leva um texto inteiro, como um link. Quem lê é a mesma [câmera](/conceitos/camera-e-galeria-no-react-native).

> [!analogia] O bilhete escrito em quadradinhos
>
> Alguém lhe passa um **bilhete** em um código de quadradinhos. Você sabe decifrar, e lê: “vá até a sala 3 e entregue a chave”. Decifrar foi rápido. Mas **quem escreveu**? O bilhete não diz. Podia ser do porteiro, ou de alguém que colou o dele **por cima**. Entender um bilhete não é o mesmo que obedecer.

```animacao
bilhete-em-quadradinhos-rn
```

## O caminho curto

```ts src/ler-com-o-sistema.ts
import { CameraView } from 'expo-camera';

export async function lerComOSistema(aoLer: (texto: string) => void) {
  if (!CameraView.isModernBarcodeScannerAvailable) return false;

  const escuta = CameraView.onModernBarcodeScanned(({ data }) => {
    escuta.remove();
    void CameraView.dismissScanner();
    aoLer(data);
  });
  await CameraView.launchScanner({ barcodeTypes: ['qr'] });
  return true;
}
```

Abre o leitor **pronto do sistema**, com moldura, lanterna e zoom. É menos código, e a pessoa já o conhece. Exige iOS 16, ou os serviços do Google no Android.

## O leitor na sua tela

```tsx leitor-de-retirada.tsx
import { CameraView, type BarcodeScanningResult } from 'expo-camera';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { lerRetirada } from '@/ler-retirada';

type Props = { aoAchar: (pedido: number) => void; aoDigitar: () => void };

export function LeitorDeRetirada({ aoAchar, aoDigitar }: Props) {
  const travado = useRef(false);
  const [aviso, setAviso] = useState('Aponte para o código da retirada');
  const [lanterna, setLanterna] = useState(false);

  const aoLer = ({ data }: BarcodeScanningResult) => {
    if (travado.current) return;
    const pedido = lerRetirada(data);
    if (pedido === null) return setAviso('Este código não é da Feirinha');
    travado.current = true;
    aoAchar(pedido);
  };

  return (
    <View style={{ flex: 1 }}>
      <CameraView
        style={StyleSheet.absoluteFill}
        enableTorch={lanterna}
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={aoLer}
      />
      <Text role="status" style={{ backgroundColor: '#fff', padding: 12 }}>
        {aviso}
      </Text>
      <Pressable role="button" onPress={() => setLanterna((acesa) => !acesa)}>
        <Text style={{ backgroundColor: '#fff' }}>{lanterna ? 'Apagar lanterna' : 'Acender lanterna'}</Text>
      </Pressable>
      <Pressable role="button" onPress={aoDigitar}>
        <Text style={{ backgroundColor: '#fff' }}>Digitar o código</Text>
      </Pressable>
    </View>
  );
}
```

Enquanto o código está na frente da câmera, o `onBarcodeScanned` dispara **várias vezes por segundo**. Sem trava, a retirada seria confirmada dez vezes.

Por que um `useRef`, e não um `useState`? O estado novo só vale no **próximo render**, e dois avisos podem chegar antes dele. A `ref` muda na hora.

## Conferir o bilhete

O texto pode ser qualquer coisa: um link de propaganda, um Pix, um endereço malicioso.

```ts src/ler-retirada.ts
export function lerRetirada(texto: string) {
  let link: URL;
  try {
    link = new URL(texto);
  } catch {
    return null;
  }

  if (link.protocol !== 'https:' || link.host !== 'feirinha.app') return null;
  const achado = /^\/retirada\/(\d{1,9})$/.exec(link.pathname);
  return achado ? Number(achado[1]) : null;
}
```

- Compare o `host` **inteiro**. `texto.includes('feirinha.app')` aceitaria `https://feirinha.app.golpe.com`.
- Mesmo certo, é só um **pedido**. Quem decide se aquela retirada existe e se a pessoa pode confirmá-la é o servidor.

> [!nao] Abrir direto o link lido
>
> É como o golpe do adesivo por cima funciona. Mostre o endereço e peça confirmação.

## O código de barras do produto

O dos produtos é o **EAN-13**: doze números e um **dígito verificador**, que pega leitura errada e erro de digitação:

```ts src/ean.ts
export function eanValido(codigo: string) {
  if (!/^\d{13}$/.test(codigo)) return false;
  const [...digitos] = codigo;
  const verificador = Number(digitos.pop());
  const soma = digitos.reduce((total, digito, i) => total + Number(digito) * (i % 2 === 0 ? 1 : 3), 0);
  return (10 - (soma % 10)) % 10 === verificador;
}
```

Peça `barcodeTypes: ['ean13', 'ean8']`. No iPhone, um código `upc_a`, comum em importados, chega como `ean13` com um **zero na frente**. Compare já contando com isso.

## Gerar o seu

Um QR é só um desenho feito a partir de um texto. A `react-native-qrcode-svg` desenha na tela. Três cuidados:

- **Fundo claro e margem branca** em volta, até no tema escuro. Sem a margem, muito leitor não acha as bordas.
- **Texto curto.** Quanto mais letras, menores os quadradinhos.
- **Nada secreto dentro.** Qualquer câmera lê. Para uma retirada, ponha um código que **vence** e serve uma vez.

> [!sim] Um retorno na hora
>
> Um [toque](/conceitos/resposta-tatil-no-react-native) e uma mudança na tela. Sem eles, a pessoa fica apontando sem saber que já leu.

> [!atencao] A câmera que não ajuda
>
> Embalagem amassada, tela trincada, sol forte, mão que treme, pessoa cega. O **“Digitar o código”** é o que salva todos esses casos, e é o mais testado no fim da feira. Escreva o número, legível, embaixo de todo QR que você gerar.
