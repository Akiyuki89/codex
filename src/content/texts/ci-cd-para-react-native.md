> [!definicao]
>
> **CI**, integração contínua, é conferir cada mudança de forma automática. **CD**, entrega contínua, é levar a mudança aprovada até quem usa. A ideia geral está em [integração e entrega contínuas](/conceitos/integracao-e-entrega-continuas). Aqui vai o que muda no celular: montar demora, assinar pede chave, e a loja pede licença.

> [!analogia] O lava-rápido com estações
>
> O carro entra em uma ponta e passa por estações na mesma ordem: água, sabão, escova, secagem. Ninguém decide nada no meio. Se a antena está levantada, uma luz vermelha para a esteira **antes** da escova, e não depois de quebrar. E nem todo carro passa por tudo: quem só quer tirar a poeira faz a pista rápida, e sai em dois minutos.

```animacao
lavajato-rn
```

## Duas esteiras

| | Conferir | Publicar |
| --- | --- | --- |
| Quando roda | Em toda proposta de mudança | Quando ela entra na linha principal |
| Quanto demora | Minutos | Dezenas de minutos |
| Precisa de chaves? | Não | Sim |
| O que faz | Tipos, regras, testes, empacotar | Montar, enviar ou atualizar pelo ar |

## Conferir

Roda no **GitHub Actions**, o serviço de automação do GitHub. Se o nome é novo, comece por [o que é o GitHub Actions](/conceitos/o-que-e-github-actions).

```yaml .github/workflows/conferir.yml
name: Conferir
on:
  pull_request:
  push:
    branches: [main]

concurrency:
  group: conferir-${{ github.ref }}
  cancel-in-progress: true

permissions:
  contents: read

jobs:
  conferir:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npx expo install --check
      - run: npx tsc --noEmit
      - run: npx expo lint
      - run: npx jest --ci
      - run: npx expo export --platform android --output-dir /tmp/pacote
```

| Passo | Pega |
| --- | --- |
| `expo install --check` | Biblioteca em versão que não combina com o Expo do projeto |
| `tsc --noEmit` | Nome errado, campo que falta |
| `expo lint` | [Tela que importa do banco](/conceitos/regras-de-importacao-com-eslint-no-react-native) |
| `jest --ci` | Regra quebrada. O `--ci` recusa snapshot novo |
| `expo export` | Import que o `tsc` aceita e o empacotador não acha |

O último passo vale ouro. Ele monta o JavaScript como na publicação. No nosso projeto mínimo, levou 12 segundos. Sem ele, o erro só aparece no servidor de montagem, muito depois.

O `concurrency` cancela a conferência antiga quando chega outra mudança. O `npm ci` instala exatamente o que está no arquivo de travas.

## Publicar

A parte pesada pode rodar na própria Expo, nos **EAS Workflows**. O truque está em não montar sempre. A **impressão digital** é um resumo de tudo que é nativo no projeto: bibliotecas, configurações, ícones. Se ela não mudou, o pacote que já está na loja serve, e basta trocar o JavaScript.

Medimos no nosso projeto, com `npx @expo/fingerprint`:

| O que mudamos | A impressão mudou? |
| --- | --- |
| Uma linha em uma tela | Não |
| A `version` do `app.json` | Não |
| A cor de fundo do ícone | Sim |
| Acrescentamos o `expo-camera` | Sim |

```yaml .eas/workflows/publicar.yml
name: Publicar
on:
  push:
    branches: ['main']

jobs:
  impressao:
    name: Impressão digital da parte nativa
    type: fingerprint
    environment: production
    env:
      APP_ENV: producao

  procurar_pacote:
    name: Já existe pacote com esta impressão?
    needs: [impressao]
    type: get-build
    params:
      fingerprint_hash: ${{ needs.impressao.outputs.android_fingerprint_hash }}
      profile: production
      wait_for_in_progress: true

  montar:
    name: Montar o Android
    needs: [procurar_pacote]
    if: ${{ !needs.procurar_pacote.outputs.build_id }}
    type: build
    params:
      platform: android
      profile: production

  enviar:
    name: Enviar para o teste interno
    needs: [montar]
    type: submit
    params:
      build_id: ${{ needs.montar.outputs.build_id }}
      profile: production

  atualizar_pelo_ar:
    name: Publicar pelo ar
    needs: [procurar_pacote]
    if: ${{ needs.procurar_pacote.outputs.build_id }}
    type: update
    environment: production
    env:
      APP_ENV: producao
    params:
      channel: production
      platform: android
      rollout_percentage: 10
```

```ramos
A impressão digital já tem pacote?
> Sim | Publica pelo ar, para 10% das pessoas
> Não | Monta, assina e envia ao teste interno
```

Os dois `APP_ENV` parecem repetição, mas fazem falta. Sem eles, o `app.config.ts` cairia no ambiente de desenvolvimento, com outro identificador e outra impressão. Conferimos: as duas são diferentes. O fluxo nunca acharia o pacote e montaria tudo, todo dia.

Há uma armadilha na segunda linha da tabela. Subir só a `version` não muda a impressão, então o fluxo publicaria pelo ar. Com a [política `appVersion`](/conceitos/atualizacoes-pelo-ar-com-eas-update), essa atualização seria endereçada a uma versão que ninguém tem instalada. Quando mudar a `version`, monte um pacote com `eas build`.

## Onde guardar as chaves

- **`EXPO_TOKEN`**: deixa um computador agir em nome da sua conta. Só é preciso se você chamar a EAS de fora dela. Fica nos [segredos do GitHub](/conceitos/segredos-no-github-actions).
- **Assinatura e chaves das lojas**: guardadas na Expo, com `eas credentials`. O arquivo da automação nem as menciona.
- **Propostas de fora**, em projeto aberto, não recebem segredos. Por isso a esteira de conferir não usa nenhum.

## O que foi conferido

Validamos os dois arquivos com os esquemas oficiais do GitHub Actions e dos EAS Workflows. Trocar `fingerprint` por `fingerprnt` reprova. O esquema garante a forma do arquivo, e não o resultado: o fluxo de publicar pede conta e projeto, e não foi executado.

> [!sim] Rode a mesma lista no seu computador
>
> Ponha os passos em um `npm run conferir`. A automação e você usam o mesmo comando, e ninguém descobre no servidor o que podia ver em casa.

> [!nao] Publicar sozinho para todo mundo
>
> Uma mudança aprovada às pressas chega a cem por cento das pessoas em minutos. Mantenha a porcentagem baixa ou ponha uma tarefa `require-approval`, que espera alguém apertar o botão.

> [!atencao] Teste de ponta a ponta fora do caminho
>
> O [Maestro](/conceitos/testes-de-ponta-a-ponta-com-maestro-no-react-native) no emulador leva muitos minutos. Rode na linha principal ou de madrugada. Em toda proposta, a equipe aprende a ignorar.
