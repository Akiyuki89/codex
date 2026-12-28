> [!definicao]
>
> O **Expo** é um **framework** (ferramentas que já combinam entre si) construído sobre o React Native. Ele cria o projeto, organiza as telas, dá acesso à câmera e a outros recursos, monta o aplicativo e o publica. **React Native puro** é montar esse conjunto por conta própria.

> [!analogia] O kit de acampamento
>
> Você pode comprar a barraca numa loja, as varetas em outra, o martelo na terceira, e descobrir no mato que a vareta é curta. Ou levar **um kit** em que tudo foi testado junto. O kit não impede ninguém de trocar a lanterna. Só garante que, na primeira noite, **a barraca fica de pé**.

```animacao
kit-de-acampamento-rn
```

## O que o React Native sozinho não traz

O React Native entrega as peças de tela e o motor. Um aplicativo precisa de mais:

| Você precisa de | Com Expo | Puro |
| --- | --- | --- |
| Criar o projeto | `create-expo-app` | CLI da comunidade |
| Várias telas | [Expo Router](/conceitos/expo-router) | Escolher e instalar |
| Câmera, avisos, arquivos | Pacotes `expo-*`, testados juntos | Um pacote de cada autor |
| Pastas `android` e `ios` | Geradas por comando | Suas, para cuidar à mão |
| Versões que combinam | `npx expo install` escolhe | Você confere |
| Montar para iPhone sem Mac | [Serviço na nuvem](/conceitos/builds-com-eas-build), com cota grátis | Precisa de um Mac |

A documentação oficial do React Native recomenda um framework para projetos novos, e o que ela indica é o Expo.

## A ideia que muda tudo: gerar em vez de guardar

Um aplicativo tem dois projetos nativos dentro: o do Android e o do iPhone. São centenas de linhas de configuração que quase ninguém lembra por que estão ali. A cada versão nova, alguém precisa atualizar tudo à mão.

O Expo propõe outra coisa. Você descreve o que quer em **um arquivo**, o `app.json`, e um comando **gera** as duas pastas:

```json app.json
{
  "expo": {
    "name": "Feirinha",
    "slug": "feirinha",
    "scheme": "feirinha",
    "icon": "./assets/images/icon.png",
    "ios": { "bundleIdentifier": "br.com.feirinha.app" },
    "android": { "package": "br.com.feirinha.app" },
    "plugins": ["expo-router", "expo-camera"]
  }
}
```

```bash
npx expo prebuild
```

As pastas viram **resultado**, como o bolo que sai da receita. Estragou? Apague e gere de novo. O nome disso é *Continuous Native Generation*, geração contínua do nativo. Quando uma biblioteca precisa mexer nessas pastas, ela traz um [config plugin](/conceitos/config-plugins-e-prebuild-no-react-native), que faz a mudança toda vez que elas nascem.

## O que era verdade e deixou de ser

> [!nao] “O Expo não aceita código nativo”
>
> Aceita: bibliotecas de terceiros e código seu, em Kotlin e Swift. O que não aceita é o **Expo Go**, um aplicativo de aprendizado. A confusão entre os dois criou a fama. Veja [a diferença](/conceitos/expo-go-e-development-build).

> [!nao] “Depois é preciso ejetar”
>
> O comando `eject` foi removido em 2022. Hoje existe o `prebuild`, que você pode rodar e desfazer quantas vezes quiser.

> [!nao] “É pago”
>
> O framework é livre. Pagos, a partir de certo uso, são os serviços na nuvem, e você pode montar tudo no seu computador.

## Quando o puro faz sentido

- Você vai pôr telas de React Native [dentro de um aplicativo que já existe](/conceitos/colocar-react-native-em-um-aplicativo-que-ja-existe).
- A empresa tem gente dedicada ao Android e ao iPhone, que prefere cuidar das pastas nativas.
- O alvo é uma plataforma que o Expo ainda não cobre.

Nesse caminho, o projeto nasce assim, e quem compila é o Android Studio e o Xcode:

```bash
npx @react-native-community/cli@latest init Feirinha
```

Mesmo ali dá para usar os pacotes `expo-*`, um por um. A escolha não é tudo ou nada.

> [!sim] Comece com Expo
>
> Você chega à primeira tela em minutos e não perde nenhuma porta. Gerar as pastas nativas e cuidar delas à mão continua possível amanhã.

> [!atencao] EAS e Expo Services são a mesma coisa
>
> Os serviços na nuvem se chamavam **EAS**. Em 2026, ganharam nomes novos: Expo Build, Expo Update, Expo Submit. Os comandos continuam `eas build` e `eas update`, e o arquivo continua `eas.json`. Você vai encontrar os dois nomes por aí, e nesta trilha também.
