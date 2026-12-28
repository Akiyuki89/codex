> [!definicao]
>
> **Atualizar a versão** é trocar o React Native, o Expo e as bibliotecas por versões novas que combinem entre si. No Expo, o número que manda é o do **SDK**: o 58 traz o React Native 0.88 e o React 19.3, testados juntos.

> [!analogia] A escada, um degrau por vez
>
> Você subiu ao sótão carregando uma caixa. Degrau por degrau, o pé sente cada um, e se um estiver solto você **sabe qual foi**. Quem pula de três em três chega antes, às vezes. Quando cai, não sabe se o culpado foi o segundo, o terceiro ou o pulo. E deixar para subir “tudo no fim do ano” é juntar os degraus em um muro.

```animacao
escada-rn
```

## Por que não dá para ficar parado

- **As lojas empurram.** Todo ano o Google exige uma API mais nova, e a Apple, um Xcode mais novo. Versão velha do Expo não monta com eles.
- **As bibliotecas andam.** A correção de que você precisa sai só para a versão atual.
- **O Expo Go** só abre a última versão do SDK.

Saem cerca de três versões do SDK por ano. Subir uma a cada quatro meses é uma tarde. Subir cinco de uma vez é um projeto.

## Antes de subir

1. A linha principal está verde, com testes passando.
2. A mudança fica em um ramo só dela, sem função nova junto.
3. Você leu as [notas da versão](https://expo.dev/changelog), a parte *breaking changes*, o que quebra.
4. Você listou as bibliotecas de fora da Expo e conferiu se cada uma já aceita a versão nova.

O quarto passo é o que mais segura a subida. Uma biblioteca sem manutenção decide a data por você. Veja [dependências seguras](/conceitos/dependencias-seguras-no-react-native).

## O degrau

```bash
npx expo install expo@^58.0.0 --fix
npx expo-doctor
```

O primeiro troca o `expo` e acerta as bibliotecas que ele conhece. O segundo passa uma lista de conferências. Para ver os dois trabalhando, deixamos duas bibliotecas do SDK 57 em um projeto do 58:

```text npx expo install --check
The following packages should be updated for best compatibility with the installed expo version:
  expo-application@57.0.3 - expected version: ~58.1.2
  expo-status-bar@57.0.1 - expected version: ~58.0.6
Your project may not work correctly until you install the expected versions of the packages.
Found outdated dependencies
```

```text npx expo-doctor (trecho)
✖ Check that packages match versions required by installed Expo SDK

❗ Major version mismatches
package           expected  found
expo-application  ~58.1.2   57.0.3
expo-status-bar   ~58.0.6   57.0.1
```

O `--check` só avisa e termina com erro, ótimo para a [automação](/conceitos/ci-cd-para-react-native). O `--fix` instala as versões certas.

Se as pastas `android` e `ios` são geradas pelo [prebuild](/conceitos/config-plugins-e-prebuild-no-react-native), apague e gere de novo. É o maior ganho de não mexer nelas à mão.

## O que costuma quebrar

Do SDK 58, para ter uma ideia do tamanho de cada item:

| Mudança | Como aparece |
| --- | --- |
| O `InteractionManager` saiu do React Native | Erro na importação. Use `requestIdleCallback` |
| `File.write()` do `expo-file-system` virou assíncrono | Falta um `await`, e o `tsc` não reclama |
| O Metro e o Expo pedem Node 22.13, 24.3 ou 26 em diante | Falha ao iniciar, no servidor de automação |
| O R8 vem ligado nos pacotes do Android | Uma biblioteca nativa falha **só** em produção |

A segunda e a quarta não aparecem no `tsc` nem na tela inicial. Por isso a ordem de conferência é: tipos, regras, testes, empacotar, **montar em modo de produção** e usar em um celular de verdade.

## Projeto sem Expo

A comunidade mantém o [Upgrade Helper](https://react-native-community.github.io/upgrade-helper/): você diz de qual versão para qual versão, e ele mostra, linha a linha, o que muda nos arquivos do Android e do iPhone. Você aplica à mão. É trabalho de paciência, e cresce com o que foi alterado nessas pastas.

## Depois

- Faça um pacote novo. Trocar de SDK muda a parte nativa, e uma [atualização pelo ar](/conceitos/atualizacoes-pelo-ar-com-eas-update) do SDK novo não pode cair no pacote velho.
- Suba a `version`, para a versão de execução mudar junto.
- [Libere aos poucos](/conceitos/liberacao-gradual-e-volta-atras-no-react-native). Esta é a hora de ir devagar.

> [!sim] Um mês de atraso, de propósito
>
> Nos primeiros dias saem várias correções pequenas. Espere as bibliotecas de que você depende se acertarem, e suba. Um mês é cautela, um ano é dívida.

> [!nao] `--force` e `--legacy-peer-deps` para calar o npm
>
> O aviso diz que duas bibliotecas não combinam. Calar não faz combinar: a falha muda de lugar e aparece no celular.

> [!atencao] O número mais novo do npm pode não ser o seu
>
> Em 28/12/2026, o React Native mais novo é o 0.89, mas o SDK 58 usa o 0.88.2. Instale sempre com `npx expo install`, que respeita o par testado.
