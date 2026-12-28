> [!definicao]
>
> Um teste **de ponta a ponta** (*end-to-end*, ou **E2E**) usa o aplicativo de verdade: abre, toca, digita e confere o que aparece. O **Maestro** é um programa gratuito que faz isso no emulador, a partir de uma lista de passos escrita em um arquivo.

> [!analogia] A caça ao tesouro
>
> Cada pista leva à próxima. “Vá até a porta azul.” Achou a porta? Só então vale ler “abra a caixa”. Se a porta azul não está lá, a brincadeira para **naquela pista**, e todo mundo sabe onde. Ninguém combina “espere trinta segundos e vá para a caixa”. Você procura até achar, e desiste se demorar demais.

```animacao
tesouro-rn
```

## O passeio

O arquivo se chama **fluxo** (*flow*). O formato é YAML: um passo por linha, com um traço na frente.

```yaml .maestro/encomendar.yml
appId: app.feirinha
tags:
  - essencial
---
- launchApp:
    clearState: true
- tapOn: 'Banca da Zuleide'
- tapOn:
    id: 'adicionar-uva'
- assertVisible: 'Sacola: R$ 8,99'
- tapOn: 'Fechar encomenda'
- assertVisible: 'Encomenda feita'
```

Em cima do `---`, qual aplicativo. O `appId` é o endereço dele: `android.package` ou `ios.bundleIdentifier`. Embaixo, os passos. `clearState` apaga os dados, para o teste sempre começar igual.

## Rodar

Instale seguindo a [página oficial](https://docs.maestro.dev/maestro-cli/how-to-install-maestro-cli). O Maestro pede Java 17 ou mais novo. Depois, com o emulador aberto e o aplicativo **instalado** nele:

```bash
maestro check-syntax .maestro/encomendar.yml
maestro test .maestro/encomendar.yml
```

O primeiro comando só lê o arquivo e aponta erro de escrita. O segundo faz o passeio.

Não temos emulador no nosso laboratório. O Maestro também dirige um navegador, então rodamos o mesmo passeio na **versão web** da Feirinha. Só o cabeçalho muda: `url` no lugar de `appId`, e a abertura sem `clearState`.

```text Saída do Maestro 2.14, na web
 > Flow encomendar
Launch app "http://127.0.0.1:30471"... COMPLETED
Tap on "Banca da Zuleide"... COMPLETED
Tap on id: adicionar-uva... COMPLETED
Assert that "Sacola: R$ 8,99" is visible... COMPLETED
Tap on "Fechar encomenda"... COMPLETED
Assert that "Encomenda feita" is visible... COMPLETED
```

Entre os dois últimos passos, a nossa tela demorava um segundo e meio no “Enviando…”. O fluxo não menciona isso. O Maestro **continuou olhando** até a frase aparecer.

## Como ele acha as coisas

| Jeito | Escreva | Quando |
| --- | --- | --- |
| Pelo texto | `tapOn: 'Fechar encomenda'` | É o que a pessoa lê |
| Pela etiqueta | `tapOn: { id: 'adicionar-uva' }` | Há vários botões iguais, ou vários idiomas |

A etiqueta é a propriedade `testID` do componente:

```tsx um-botao-por-produto.tsx
import { Pressable, Text } from 'react-native';

export const Adicionar = ({ id, aoTocar }: { id: string; aoTocar: () => void }) => (
  <Pressable testID={`adicionar-${id}`} role="button" onPress={aoTocar}>
    <Text>Adicionar</Text>
  </Pressable>
);
```

O Maestro lê a **árvore de acessibilidade**, a descrição da tela que o sistema monta para os leitores de tela. Por isso serve para qualquer tecnologia, e por isso um botão sem texto nem rótulo é invisível para ele também.

## O texto é inteiro

Trocamos a conferência por `assertVisible: 'Sacola'`. A palavra está na tela. Mesmo assim:

```text Saída
Assert that "Sacola" is visible... FAILED

Assertion is false: "Sacola" is visible
```

O Maestro compara com o texto **completo** do elemento, que é “Sacola: R$ 8,99”. Para aceitar o resto, use uma expressão regular: `'Sacola.*'`, em que `.*` quer dizer “qualquer coisa depois”.

Na falha, ele guarda uma foto da tela e a lista do que havia nela, na pasta que aparece no fim da mensagem. Comece por ali.

## Passos que ajudam

| Passo | Para |
| --- | --- |
| `inputText: 'Ana'` | Digitar no campo aberto |
| `scrollUntilVisible` | Rolar até achar o elemento |
| `runFlow: entrar.yml` | Reaproveitar outro fluxo, como o login |
| `extendedWaitUntil` | Dar mais tempo a algo demorado |
| `setAirplaneMode: enabled` | Cortar a internet (só no Android) |
| `takeScreenshot: sacola` | Guardar uma foto |

Com `setAirplaneMode` dá para escrever o passeio mais importante da Feirinha, o da retirada **sem sinal**:

```yaml .maestro/retirar-sem-internet.yml
appId: app.feirinha
tags:
  - essencial
---
- launchApp
- tapOn: 'Minhas encomendas'
- assertVisible: 'Banca da Zuleide'
- setAirplaneMode: enabled
- stopApp
- launchApp
- tapOn: 'Minhas encomendas'
- assertVisible: 'Banca da Zuleide'
- setAirplaneMode: disabled
```

No iPhone e na web, o passo do modo avião passa sem fazer nada. Lá, este fluxo daria uma **falsa** aprovação.

## Quando rodar

A cada alteração, rode só os essenciais: `maestro test --include-tags=essencial .maestro`. O conjunto todo, à noite ou antes de publicar. Dentro da [esteira de CI](/conceitos/ci-cd-para-react-native), os fluxos rodam sobre um aplicativo recém-montado, e a Expo tem um [tipo de tarefa pronto](https://docs.expo.dev/eas/workflows/examples/e2e-tests/) para isso.

> [!sim] Teste a versão de produção
>
> O aplicativo de desenvolvimento abre um menu, mostra avisos e depende do Metro. Monte uma versão como a da loja, apontando para um servidor de homologação.

> [!nao] Um fluxo depender do outro
>
> Se “fechar encomenda” só funciona depois de “entrar”, a falha do primeiro derruba todos, e você não sabe qual quebrou. Cada fluxo começa do zero e chama o login com `runFlow`.

> [!atencao] iPhone de verdade, ainda não
>
> Em dezembro de 2026, o Maestro roda em emulador e aparelho **Android**, e em **simulador** de iPhone. A versão atual recusa iPhones físicos. Para eles, veja [testes em vários aparelhos](/conceitos/testes-em-varios-aparelhos-no-react-native).
