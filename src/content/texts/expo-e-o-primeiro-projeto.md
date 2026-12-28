> [!definicao]
>
> O **`create-expo-app`** é o programa que cria um projeto pronto para rodar. O **`npx expo start`** liga um servidor no seu computador, que manda o código para o celular a cada mudança.

> [!analogia] A muda que já vem no vaso
>
> Dá para plantar a semente e esperar semanas para saber se a terra era boa. Ou levar para casa **uma muda que já pegou**, com vaso, terra e quatro folhas. Ela está viva hoje. O seu trabalho começa em podar e escolher para onde ela cresce. O projeto criado pelo Expo é a muda: abre na primeira vez.

```animacao
muda-no-vaso-rn
```

## O que ter antes

- **[Node.js](/tecnologias/nodejs)**: versão 22.13 ou mais nova na linha 22, 24.3 ou mais nova na linha 24, ou a 26.
- Um **editor**, como o VS Code.
- Um **celular** Android ou iPhone, com o aplicativo **Expo Go**, da loja oficial.

```bash
node --version
```

Não é preciso instalar Android Studio nem Xcode agora. Eles entram [mais tarde](/conceitos/expo-go-e-development-build).

## 1. Criar

```bash
npx create-expo-app@latest feirinha
cd feirinha
```

O `npx` baixa o programa, usa e joga fora: nada fica instalado no computador. A pasta `feirinha` traz um exemplo com duas abas. Para começar de uma tela limpa:

```bash
npm run reset-project
```

Ele pergunta se você quer guardar o exemplo na pasta `example` ou apagar. Guarde: é um bom lugar para espiar.

## 2. Ligar

```bash
npx expo start
```

O terminal mostra um QR Code, o endereço e uma lista de teclas:

```text Saída (trecho)
Starting Metro Bundler

› Press a │ open Android
› Press w │ open web

› Press j │ open debugger
› Press r │ reload app
› Press m │ toggle menu
```

Deixe esse terminal aberto. Ele é o servidor: fechou, o celular perde a fonte do código. Para desligar de propósito, `Ctrl+C`.

## 3. Abrir no celular

- **Android**: abra o Expo Go e use a opção de ler o QR Code.
- **iPhone**: aponte a câmera para o QR Code e toque no aviso. O Expo Go do iPhone pede que você entre na **mesma conta Expo** no aplicativo e no computador, com `npx expo login`. A conta é gratuita.

Na primeira vez, o celular baixa o pacote inteiro. Depois, só o que mudou.

## 4. Mudar

A primeira tela é o arquivo `src/app/index.tsx`. Troque o conteúdo:

```tsx src/app/index.tsx
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function Inicio() {
  const [aberta, setAberta] = useState(false);

  return (
    <View style={estilos.tela}>
      <Text style={estilos.titulo}>Feirinha</Text>
      <Text>{aberta ? 'A feira está aberta. Boas compras!' : 'A feira abre às 7h.'}</Text>
      <Pressable role="button" style={estilos.botao} onPress={() => setAberta(!aberta)}>
        <Text style={estilos.textoDoBotao}>{aberta ? 'Fechar' : 'Abrir'} a feira</Text>
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  titulo: { fontSize: 32, fontWeight: 'bold' },
  botao: { backgroundColor: '#2f7d4f', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 20 },
  textoDoBotao: { color: 'white', fontSize: 16 },
});
```

Salve. A tela troca sem você tocar no celular. Aperte o botão, e a frase muda.

Três coisas para notar, que os próximos artigos explicam: a tela é uma função exportada com `export default`; o texto está sempre dentro de `Text`; e o estilo é um objeto no fim do arquivo.

## Instalar pacotes

```bash
npx expo install expo-camera
```

Use o **`expo install`**, e não o `npm install`, para tudo o que toca no celular. Ele escolhe a versão que combina com o seu SDK. Se algo ficou desencontrado:

```bash
npx expo install --check
npx expo-doctor
```

## Não abriu?

| O que aparece | Causa provável | O que fazer |
| --- | --- | --- |
| O celular fica carregando para sempre | Redes diferentes: ele no 4G, o computador no wi-fi | Ponha os dois no mesmo wi-fi |
| Mesmo wi-fi, e nada | A rede impede um aparelho de ver o outro, comum em empresa e escola | `npx expo start --tunnel`, que passa pela internet. Pede login e é mais lento |
| Aviso de versão incompatível | O Expo Go da loja só abre o SDK mais novo | Atualize o projeto ou use uma [development build](/conceitos/expo-go-e-development-build) |
| No Windows com WSL, o celular não acha o endereço | O endereço mostrado é o de dentro do WSL | `--tunnel`, ou rode o projeto direto no Windows |

> [!sim] Use um celular de verdade desde o primeiro dia
>
> O dedo, o tamanho e a luz do sol mostram problemas que a janela do computador esconde.

> [!atencao] A tecla w também funciona
>
> Ela abre a tela no navegador, com o `react-native-web`. É útil para uma olhada rápida no layout. Não confie nela para mais do que isso: teclado, gestos, bordas e fontes são diferentes no aparelho.
