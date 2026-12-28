> [!definicao]
>
> O **Detox** é uma ferramenta de testes de ponta a ponta feita para o React Native pela Wix. Os testes são escritos em JavaScript. A diferença para o [Maestro](/conceitos/testes-de-ponta-a-ponta-com-maestro-no-react-native) está no lugar: uma parte do Detox roda **dentro** do aplicativo e sabe se ele ainda está ocupado.

> [!analogia] O professor que espera a turma copiar
>
> Um professor escreve no quadro e conta até trinta antes de apagar. Às vezes sobra tempo, às vezes metade da turma não terminou. Outro professor olha para as **cabeças**: enquanto alguém ainda copia, ele espera. Quando a última caneta para, apaga. Não conta segundos. O Detox é o segundo professor.

```animacao
turma-rn
```

## Caixa preta e caixa cinza

Quem testa por fora, sem saber o que acontece dentro, faz teste de **caixa preta**. É o Maestro: ele olha a tela e tenta de novo até achar. O Detox faz **caixa cinza**: usa a tela como uma pessoa, mas espia por dentro para saber a hora.

Antes de cada passo, ele espera terminar:

- os pedidos de rede em andamento;
- o trabalho da thread da tela e da thread do JavaScript;
- os cálculos de layout, as animações e os `setTimeout`.

São as mesmas peças de [as threads do aplicativo](/conceitos/as-threads-do-aplicativo-no-react-native).

## O teste

```ts e2e/encomendar.test.ts
import { by, device, element, expect } from 'detox';

describe('encomendar', () => {
  beforeAll(async () => {
    await device.launchApp({ newInstance: true, delete: true });
  });

  it('põe a uva na sacola e fecha', async () => {
    await element(by.text('Banca da Zuleide')).tap();
    await element(by.id('adicionar-uva')).tap();
    await expect(element(by.text('Sacola: R$ 8,99'))).toBeVisible();

    await element(by.text('Fechar encomenda')).tap();
    await expect(element(by.text('Encomenda feita'))).toBeVisible();
  });
});
```

Não há espera nenhuma escrita. Depois do “Fechar encomenda”, o Detox vê o pedido de rede aberto e só procura “Encomenda feita” quando ele termina. O `delete: true` reinstala o aplicativo, para começar sem dados.

`by.id` procura pelo `testID`, `by.text` pelo texto e `by.label` pelo rótulo de acessibilidade. O `expect` aqui é o do Detox, e não o do Jest.

## Preparar o projeto

```bash
npm install --save-dev detox
npx detox init
```

O `init` cria três arquivos: `.detoxrc.js`, `e2e/jest.config.js` e um teste de exemplo. No primeiro você diz **como montar** o aplicativo, **onde ele sai** e **em que aparelho** roda:

```js .detoxrc.js (trecho)
/** @type {Detox.DetoxConfig} */
module.exports = {
  testRunner: { args: { $0: 'jest', config: 'e2e/jest.config.js' } },
  apps: {
    'android.release': {
      type: 'android.apk',
      binaryPath: 'android/app/build/outputs/apk/release/app-release.apk',
      build: 'cd android && ./gradlew assembleRelease assembleAndroidTest -DtestBuildType=release',
    },
  },
  devices: {
    emulator: { type: 'android.emulator', device: { avdName: 'Pixel_6_API_35' } },
  },
  configurations: {
    'android.emu.release': { device: 'emulator', app: 'android.release' },
  },
};
```

```bash
npx detox build --configuration android.emu.release
npx detox test --configuration android.emu.release
```

São dois pacotes: o do aplicativo e o de teste, que leva o ajudante. É o `assembleAndroidTest` do comando.

Não rodamos esta parte. No nosso laboratório não há emulador. Conferimos os arquivos que o `init` cria e os tipos do teste.

## Antes de escolher, olhe a versão

Em 28/12/2026, a página oficial do Detox 20 declara compatibilidade com o React Native de **0.77 a 0.84**. As versões mais novas “podem funcionar”, sem teste da equipe. O Expo SDK 58 usa a 0.88.

Para projetos Expo há mais um cuidado. A equipe do Detox diz que não mantém nada próprio para o Expo. O [plugin de configuração](/conceitos/config-plugins-e-prebuild-no-react-native) da comunidade, `@config-plugins/detox` 11, declara o SDK 53.

| | Maestro | Detox |
| --- | --- | --- |
| Teste escrito em | YAML | JavaScript ou TypeScript |
| Entra no aplicativo | Não | Sim, um pacote de teste |
| Espera | Olhando a tela | Sabendo do trabalho interno |
| Serve para | Qualquer aplicativo | React Native |
| Projeto Expo atual | Caminho da documentação | Por sua conta |

Para começar hoje com Expo, use o Maestro. O Detox faz sentido em um projeto sem Expo, em versão coberta, com uma equipe que quer o teste na mesma linguagem do código e a espera exata.

## Quando ele espera para sempre

A sincronia tem um lado ruim. Se o aplicativo **nunca** para, o Detox nunca segue:

- um ícone girando sem fim;
- uma consulta que se repete a cada segundo;
- uma conexão aberta que conta como pedido.

O Detox avisa no terminal o que está ocupando o aplicativo, se demorar. Para endereços conhecidos, `device.setURLBlacklist` tira o pedido da conta. Em último caso, `device.disableSynchronization()` desliga a espera em um trecho. Ligue de novo logo depois.

> [!nao] Desligar a sincronia no projeto inteiro
>
> O teste “para de travar” e volta a precisar de esperas contadas em segundos. Você fica com o trabalho de instalar o Detox e sem o motivo de usá-lo.

> [!atencao] O `testID` serve aos dois
>
> As etiquetas que você pôs para o Maestro são as mesmas que o Detox usa, e que a [Testing Library](/conceitos/jest-e-react-native-testing-library) acha com `getByTestId`. Se um dia trocar de ferramenta, os componentes não mudam.
