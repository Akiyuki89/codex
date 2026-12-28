> [!definicao]
>
> **Montar** um aplicativo é juntar o JavaScript, a parte nativa, as imagens e a assinatura em um arquivo que o celular instala. A **EAS Build** faz isso em computadores da Expo. Em dezembro de 2026, a documentação já chama o serviço de **Expo Build**. Os comandos continuam começando com `eas`.

> [!analogia] A gráfica que imprime o convite
>
> Você desenhou o convite no computador. Para imprimir em papel grosso, com dourado, precisaria de uma máquina que custa mais que a festa. Você manda o arquivo para a **gráfica**, com uma ficha: papel, tamanho, quantidade. Ela devolve a caixa pronta. Mas a gráfica só imprime o que **recebeu**. Se a fonte ficou no seu computador, o convite sai com a letra trocada.

```animacao
grafica-rn
```

## Os arquivos que saem da montagem

| Arquivo | Para que serve |
| --- | --- |
| **APK** | Instala direto no celular. É o do teste |
| **AAB** | Vai para a Play Store, que gera um APK sob medida para cada aparelho |
| **IPA** | O do iPhone, para a App Store ou para aparelhos registrados |

Mandar o AAB por mensagem para a Zuleide não adianta: o celular dela não sabe abrir.

## Os perfis

O `eas.json` é a ficha da gráfica. Cada perfil responde para quem é o pacote:

```json eas.json
{
  "cli": {
    "version": ">=28.0.0",
    "appVersionSource": "remote"
  },
  "build": {
    "base": { "node": "24.24.0" },
    "development": {
      "extends": "base",
      "environment": "development",
      "developmentClient": true,
      "distribution": "internal",
      "env": { "APP_ENV": "desenvolvimento" }
    },
    "preview": {
      "extends": "base",
      "environment": "preview",
      "distribution": "internal",
      "channel": "preview",
      "env": { "APP_ENV": "homologacao" }
    },
    "production": {
      "extends": "base",
      "environment": "production",
      "channel": "production",
      "autoIncrement": true,
      "env": { "APP_ENV": "producao" }
    }
  }
}
```

| Campo | O que faz |
| --- | --- |
| `extends` | Copia outro perfil e muda só a diferença |
| `developmentClient` | Monta com as ferramentas de quem programa |
| `distribution: internal` | Gera APK, ou IPA para aparelhos registrados, com um link |
| `channel` | De onde vêm as [atualizações pelo ar](/conceitos/atualizacoes-pelo-ar-com-eas-update) |
| `environment` | Quais variáveis guardadas na Expo entram na montagem |
| `env` | Variáveis escritas aqui mesmo. É o `APP_ENV` dos [ambientes](/conceitos/ambientes-desenvolvimento-homologacao-e-producao-no-react-native) |

Passamos o arquivo pelo mesmo pacote que a ferramenta usa para ler, o `@expo/eas-json`. Ele resolveu os quatro perfis. Depois trocamos `channel` por `chanel`, de propósito:

```text Saída
eas.json is not valid.
- "build.preview.chanel" is not allowed
```

Um nome errado para a montagem logo no começo. É bem melhor que um pacote sem canal, que nunca receberia atualização.

## O primeiro pacote

```bash
npm install --global eas-cli
eas login
eas build:configure
eas build --platform android --profile preview
```

Isto pede uma conta na Expo e não foi executado no nosso laboratório. Pela documentação, o caminho é este:

**O que acontece**

```fluxo
> No seu computador | Confere o projeto, prepara a assinatura e junta os arquivos
> Envio | Sobe um pacote com o código
> No servidor | Instala as dependências e roda o expo-doctor
> Prebuild | Gera as pastas android e ios a partir do app.json
> Montagem | Roda o Gradle ou o Xcode e assina
> Resultado | Devolve um link para baixar
```

Para o iPhone, você precisa da assinatura anual da Apple. O Mac fica por conta da Expo.

## Só vai o que está na mala

A EAS manda uma cópia do projeto **sem** os arquivos do `.gitignore`. Isso explica o erro mais comum: funciona no seu computador, falha lá. Quase sempre é um arquivo `.env` ou um `google-services.json` que ficou para trás.

Em vez de tirar o arquivo do `.gitignore`, guarde o valor na Expo com `eas env:set`. Se precisar de regras diferentes das do Git, crie um `.easignore`. Atenção: ele **substitui** o `.gitignore`, então copie o conteúdo antes.

Um pacote acima de 150 MiB gera aviso. Costuma ser vídeo ou resultado de montagem antiga.

## Quando falha

| Onde parou | Onde procurar |
| --- | --- |
| `Install dependencies` | O `package-lock.json` não acompanha o `package.json` |
| `Run expo-doctor` | Versões que não combinam. Rode `npx expo install --check` |
| `Prebuild` | `app.config.ts` ou um config plugin. Rode `npx expo prebuild` aí |
| `Run gradlew` | Biblioteca nativa. Procure o **primeiro** erro do registro, e não o último |
| Empacotar o JavaScript | Rode `npx expo export` no seu computador |

## Montar em casa e quanto custa

Com `eas build --local`, as mesmas etapas rodam no seu computador. Você precisa ter o Android Studio, ou um Mac com o Xcode. Serve para investigar um erro sem esperar a fila e para empresas que não podem mandar o código para fora.

Em 28/12/2026, o plano grátis dá até 15 montagens de Android e 15 de iPhone por mês, com limite de 45 minutos cada. O primeiro plano pago custa 19 dólares por mês. Veja o valor de hoje em [expo.dev/pricing](https://expo.dev/pricing).

> [!sim] Trave as versões
>
> Guarde o arquivo de travas no Git e fixe o `node` no perfil. O pacote de hoje e o de daqui a um mês saem com as mesmas ferramentas.

> [!nao] Montar a cada mudança de tela
>
> Uma montagem leva minutos. Tela, cor e regra são JavaScript: aparecem na hora no [development build](/conceitos/expo-go-e-development-build). Monte de novo só quando a parte nativa mudar.

> [!atencao] O link é público
>
> O endereço de um pacote interno abre para quem o tiver, sem senha. Nas configurações do projeto dá para exigir uma conta.
