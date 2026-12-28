> [!definicao]
>
> Uma **biblioteca nativa** é um pacote do npm que, além de JavaScript, traz código de Android e de iOS. Esse código precisa ser **compilado dentro do seu aplicativo**. O processo que a encontra e a liga ao projeto sozinho se chama ***autolinking***.

> [!analogia] A geladeira que precisa caber
>
> Comprar um tempero é levar para casa e usar. Comprar uma **geladeira** pede mais: medir a porta da cozinha, ver a voltagem, saber se há assistência na cidade. E, uma vez instalada, trocar dá trabalho. Pacote só de JavaScript é tempero. Biblioteca nativa é geladeira. Meça antes.

```animacao
geladeira-rn
```

## É nativa ou não?

Olhe os arquivos do pacote. Se houver as pastas `android` ou `ios`, um `.podspec` ou um *config plugin*, é nativa. As consequências:

| | Só JavaScript | Nativa |
| --- | --- | --- |
| Usar depois de instalar | Recarregar | [Montar de novo](/conceitos/expo-go-e-development-build) |
| Funciona no Expo Go | Sim | Só as que já vêm nele |
| Chega por atualização remota | Sim | Não: pede versão nova na loja |
| Quebra ao subir de versão | Raro | Mais comum |

## Medir antes de comprar

Procure nesta ordem: o próprio React Native, o **Expo SDK** e, por fim, o [React Native Directory](https://reactnative.directory), um catálogo só de bibliotecas para React Native. Ele responde o que o npm não diz: funciona na nova arquitetura? Tem *config plugin*? Está abandonada?

> [!sim] Versão recente e problemas respondidos
>
> Abra a página do código. Olhe a data da última versão, e se alguém responde às dúvidas.

> [!sim] Uma tela de teste, em um dia
>
> Instale em um ramo à parte, faça a tela mais difícil e rode nos **dois** sistemas.

> [!nao] Escolher pelo número de estrelas
>
> Estrela não se devolve. Bibliotecas paradas há anos continuam com milhares.

## Instalar

```bash
npx expo install react-native-ble-plx
npx expo run:android
```

O `npx expo install` não é um `npm install` com outro nome. Ele consulta quais versões foram testadas com o **seu** SDK. O segundo comando monta o aplicativo, agora com o código novo dentro.

**O que o autolinking faz**

```fluxo
Ler o package.json do projeto
Procurar código nativo em cada pacote
Incluir cada um no Gradle (Android) e no CocoaPods (iOS)
Compilar tudo em um aplicativo só
```

## A revisão geral

```bash
npx expo-doctor
```

É um exame do projeto inteiro. Rodamos em um projeto montado às pressas, de propósito. Veja um trecho:

```text Saída (trecho)
16/20 checks passed. 4 checks failed. Possible issues detected:

✖ Check that required peer dependencies are installed
Missing peer dependency: react-native-safe-area-context
Required by: expo-router
Advice:
Your app may crash outside of Expo Go without these dependencies.
Native module peer dependencies must be installed directly.
```

Esse é um erro traiçoeiro. No Expo Go a tela abre, porque ele já traz a peça. No aplicativo de verdade, cai. Ponha o `expo-doctor` na [integração contínua](/conceitos/ci-de-projeto-node).

## Guardar em um arquivo só

A geladeira pode sair de linha. Quando sair, você quer trocar **um** arquivo:

```ts src/vibracao/index.ts
import * as Haptics from 'expo-haptics';

/** Um toque leve ao pôr na sacola. Aparelho sem motor não faz nada. */
export function vibrarDeLeve(): void {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
}

export function vibrarErro(): void {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => undefined);
}
```

O resto da Feirinha chama `vibrarDeLeve()` e nunca viu o nome `expo-haptics`. O nome diz a **intenção**. Essa ideia cresce em [portas e adaptadores](/conceitos/portas-e-adaptadores-no-celular-no-react-native).

## Quando ela quase serve

- **Falta uma configuração nativa**: escreva um [config plugin](/conceitos/config-plugins-e-prebuild-no-react-native).
- **Falta uma função**: proponha a mudança no projeto dela. Enquanto isso, `npx patch-package nome` guarda o seu remendo no repositório.
- **Falta tudo**: existe uma biblioteca de Android ou de iPhone pronta? Embrulhe-a em um [módulo seu](/conceitos/modulos-nativos-com-expo-modules).

> [!atencao] `Cannot find native module`
>
> É o erro mais comum, e quase nunca é defeito da biblioteca. O JavaScript novo está rodando em um aplicativo **montado antes** da instalação. Monte de novo com `npx expo run:android`. Se a mensagem aparece no Expo Go, a biblioteca não vem nele.
