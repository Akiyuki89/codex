> [!definicao]
>
> Uma página para **consultar**. Conferida com o `--help` do Expo SDK 58 e da `eas-cli` 28.5, em 28/12/2026. Os componentes estão na [outra cola](/conceitos/cheat-sheet-de-react-native).

> [!analogia] O chaveiro com etiquetas
>
> O zelador tem quarenta chaves na argola, todas parecidas. Em cada uma, uma etiqueta colorida: “portão”, “caixa d'água”, “salão”. Ele não decorou os dentes de nenhuma. Olha a etiqueta e gira. O segredo está em **duas cores**: azul é do prédio dele, vermelha é da portaria central, que pede crachá.

```animacao
chaveiro-rn
```

## Começar e rodar

| Comando | Faz |
| --- | --- |
| `npx create-expo-app@latest feirinha` | Cria o projeto |
| `npx expo start` | Liga o servidor de desenvolvimento |
| `npx expo start -c` | O mesmo, limpando o cache do empacotador |
| `npx expo start --tunnel` | Quando o celular está em outra rede |
| `npx expo start --no-dev --minify` | JavaScript em modo de produção, para medir |
| `npx expo run:android` | Monta e instala no Android. Pede o Android Studio |
| `npx expo run:android --variant release` | Em modo de produção |
| `npx expo run:ios --configuration Release` | O mesmo no iPhone. Pede um Mac |

Com o `start` ligado, use as teclas:

| Tecla | Faz | Tecla | Faz |
| --- | --- | --- | --- |
| `a` | Abre no Android | `r` | Recarrega |
| `i` | Abre no simulador do iPhone | `j` | Abre o depurador |
| `w` | Abre na web | `m` | Abre o menu no aparelho |
| `s` | Troca entre Expo Go e development build | `?` | Mostra todas |

## Bibliotecas e conferência

| Comando | Faz |
| --- | --- |
| `npx expo install expo-camera` | Instala a versão que combina com o seu SDK |
| `npx expo install --check` | Aponta versões que não combinam |
| `npx expo install --fix` | Conserta |
| `npx expo install expo@^58.0.0 --fix` | [Sobe de SDK](/conceitos/atualizar-a-versao-do-react-native) |
| `npx expo-doctor` | Passa uma lista de conferências |
| `npx expo lint` | Roda o ESLint |
| `npx tsc --noEmit` | Confere os tipos |
| `npx expo config --type public` | Mostra a configuração já resolvida |

## Parte nativa e pacote de JavaScript

| Comando | Faz |
| --- | --- |
| `npx expo prebuild` | [Gera `android` e `ios`](/conceitos/config-plugins-e-prebuild-no-react-native), **apagando** as antigas |
| `npx expo prebuild --no-clean` | Aplica por cima, sem apagar |
| `npx expo prebuild -p android` | Só uma plataforma |
| `npx expo export -p android` | Empacota o JavaScript em `dist` |
| `npx expo export -p android --source-maps` | Com o [mapa de código](/conceitos/relatorio-de-falhas-em-producao-no-react-native) |
| `npx expo export -p web` e `npx expo serve` | Gera a versão web e abre |
| `npx @expo/fingerprint fingerprint:generate` | [Impressão digital](/conceitos/ci-cd-para-react-native) da parte nativa |

## Montar

Instale com `npm install --global eas-cli`. Depois, `eas login`.

| Comando | Faz |
| --- | --- |
| `eas init` | Cria ou liga o projeto na Expo |
| `eas build:configure` | Cria o [`eas.json`](/conceitos/builds-com-eas-build) |
| `eas build -p android -e preview` | Monta um perfil. `-e` é o mesmo que `--profile` |
| `eas build -p all --auto-submit` | Monta os dois e já envia às lojas |
| `eas build -p android --local` | Monta no seu computador |
| `eas build:list --limit 5` | Últimas montagens |
| `eas build:run -p android --latest` | Instala a última no emulador |
| `eas build:version:set` | Diz à EAS o [número de build](/conceitos/versoes-e-numeros-de-build-no-react-native) atual |
| `eas credentials -p android` | Vê e troca a [assinatura](/conceitos/assinatura-do-aplicativo-no-react-native) |
| `eas device:create` | Registra um iPhone para teste |

## Enviar e atualizar

| Comando | Faz |
| --- | --- |
| `eas submit -p android --latest` | Envia o último pacote à [loja](/conceitos/google-play-e-app-store-no-react-native) |
| `eas update --channel preview --environment preview -m "Texto"` | Publica [pelo ar](/conceitos/atualizacoes-pelo-ar-com-eas-update) |
| `eas update … --rollout-percentage 10` | Só para 10% das pessoas |
| `eas update:edit --rollout-percentage 100` | Aumenta a porcentagem |
| `eas update:rollback` | Volta à anterior ou à do pacote |
| `eas update:list --all` | Lista o que foi publicado |

## Variáveis e automação

| Comando | Faz |
| --- | --- |
| `eas env:set production --name API --value https://… --visibility plaintext` | Guarda uma variável |
| `eas env:list production` | Lista |
| `eas env:pull development` | Traz para um arquivo `.env` local |
| `eas workflow:validate .eas/workflows/publicar.yml` | Confere o arquivo |
| `eas workflow:run .eas/workflows/publicar.yml` | Roda |

## Os arquivos

| Arquivo | Guarda |
| --- | --- |
| `app.json` | Nome, ícone, identificador, plugins |
| `app.config.ts` | O mesmo, com escolhas por [ambiente](/conceitos/ambientes-desenvolvimento-homologacao-e-producao-no-react-native) |
| `eas.json` | Perfis de montagem e de envio |
| `.eas/workflows/*.yml` | [Automação](/conceitos/ci-cd-para-react-native) na Expo |
| `.easignore` | O que não vai para o servidor. Substitui o `.gitignore` |

## Está estranho? Nesta ordem

1. `npx expo start -c`, para limpar o cache.
2. `npx expo-doctor`, para achar versão que não combina.
3. Apague `node_modules` e instale de novo.
4. Apague `android` e `ios`, se são geradas, e monte outra vez.
5. Instale um [development build](/conceitos/expo-go-e-development-build) novo, se entrou biblioteca nativa.

> [!nao] `CI=1` no seu computador
>
> Essa variável desliga a vigia dos arquivos no `expo start`. Você salva, e nada muda na tela. É para servidor de automação.

> [!atencao] As colas envelhecem
>
> Os comandos mudam entre versões. Todo comando daqui aceita `--help`, que nunca está desatualizado.
