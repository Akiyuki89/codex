> [!definicao]
>
> ***Brownfield*** é o nome dado a um aplicativo que **já existe**, em Kotlin ou Swift, e recebe telas em React Native. O contrário, começar do zero, é *greenfield*. Os nomes vêm da construção: terreno já ocupado e terreno limpo.

> [!analogia] O quiosque no corredor
>
> O shopping está pronto, com lojas, luz e segurança. No corredor aparece um **quiosque** de sorvete. Ele chega montado em um caminhão, encaixa na tomada e abre. O shopping não precisou de reforma, e o quiosque não precisou construir um prédio. Quem passeia nem percebe que são empresas diferentes. Mas o quiosque ocupa espaço e usa a energia do prédio.

```animacao
quiosque-rn
```

## Dois jeitos

| | Integrado | Isolado |
| --- | --- | --- |
| Onde mora o código | No mesmo projeto | Em um projeto à parte |
| O que o time nativo recebe | Todo o React Native para montar | Uma biblioteca **pronta** |
| Precisa de Node na máquina deles | Sim | Não |
| Combina com | Um time só, que mexe nos dois lados | Times separados |

No isolado, a biblioteca é um arquivo **AAR** no Android e **XCFrameworks** no iPhone. São os formatos que esses times já usam para qualquer dependência. É dele que trata o resto do artigo.

## Embalar

Um projeto Expo comum, com um pacote a mais:

```bash
npx expo install expo-brownfield
npx expo-brownfield build:android
npx expo-brownfield build:ios
```

```json app.json (trecho)
{
  "expo": {
    "plugins": [
      ["expo-brownfield", { "android": { "group": "app.feirinha", "libraryName": "ofertas", "package": "app.feirinha.ofertas", "version": "1.0.0" } }]
    ]
  }
}
```

O primeiro `build` publica o AAR no repositório Maven do computador. O segundo grava a pasta `artifacts`. Ele pede um Mac.

## Abrir a tela no Android

```kotlin build.gradle.kts (trecho)
dependencies {
  implementation("app.feirinha:ofertas:1.0.0")
}
```

```kotlin TelaDeOfertas.kt
import android.os.Bundle
import app.feirinha.ofertas.BrownfieldActivity
import app.feirinha.ofertas.showReactNativeFragment

class TelaDeOfertas : BrownfieldActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    showReactNativeFragment()
  }
}
```

Para o Android, é uma `Activity` como as outras. Abre com um `Intent`, e o resto do aplicativo não sabe o que há dentro.

## Abrir no iPhone

```text ViewController.swift (trecho)
// uma vez, na abertura do aplicativo
ReactNativeHostManager.shared.initialize()

// onde a tela deve aparecer
let tela = ReactNativeViewController(moduleName: "main")
navigationController?.pushViewController(tela, animated: true)
```

## Conversar

O pacote traz três formas de os lados se falarem:

```tsx src/tela/ofertas.tsx
import { popToNative, sendMessage, useSharedState } from 'expo-brownfield';
import { Button, Text, View } from 'react-native';

export function Ofertas() {
  const [bairro] = useSharedState<string>('bairro', 'Centro');

  const reservar = (produto: string) => {
    sendMessage({ tipo: 'reservar', produto });
    popToNative();
  };

  return (
    <View>
      <Text>Ofertas em {bairro}</Text>
      <Button title="Reservar uva" onPress={() => reservar('uva')} />
    </View>
  );
}
```

- **`useSharedState`**: um valor que os dois leem e mudam. O lado nativo escreve o bairro, e a tela redesenha.
- **`sendMessage`**: um aviso para o outro lado. Quem ouve decide o que fazer.
- **`popToNative`**: fecha a tela e volta para a nativa.

> [!sim] Combinar as mensagens por escrito
>
> Elas são objetos soltos, e nenhum compilador confere os dois lados. Um arquivo com a lista de tipos e campos evita a semana de “aqui funciona”.

## O preço

O quiosque usa a energia do prédio. Com a primeira tela, entram o React Native, o Hermes e o tempo de ligá-los. Uma tela só carrega o custo inteiro. A segunda já vem quase de graça.

- Comece por uma tela que **muda sempre** e que hoje é feita duas vezes.
- Evite a primeira tela do aplicativo: ela pagaria o tempo de ligar o motor na [abertura](/conceitos/tempo-de-abertura-no-react-native).
- Decida quem é dono do login. O lado nativo entrega o que a tela precisa, e ela não pede a senha de novo.

> [!nao] Contar com o aplicativo de desenvolvimento do Expo
>
> O Expo Dev Client não funciona em brownfield. O restante do SDK, os módulos e o Expo Router funcionam.

> [!atencao] Metade para sempre
>
> Muitos times começam pensando em migrar tudo e param no meio, com dois jeitos de fazer botão, dois de navegar e dois de medir. Antes da primeira tela, escreva o destino: **conviver** ou **trocar**. As duas respostas são boas. Não ter resposta é que custa caro. Um [registro de decisão](/conceitos/registro-de-decisoes-no-react-native) resolve em uma página.
