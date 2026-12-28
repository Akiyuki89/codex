> [!definicao]
>
> **Código por plataforma** é o trecho que muda conforme o sistema: Android, iOS ou web. O React Native oferece dois jeitos: perguntar com **`Platform`** no meio do código, ou escrever **arquivos separados** e deixar o empacotador escolher.

> [!analogia] O mesmo carro, o volante do outro lado
>
> Uma montadora vende o mesmo carro no Brasil e na Inglaterra. Motor, portas e bancos são iguais. O **volante** muda de lado. Ninguém projeta dois carros por causa disso: a fábrica tem um encaixe para o painel, e duas peças que cabem nele. O seu aplicativo é o carro. As poucas peças que mudam ficam em um encaixe só.

```animacao
volante-rn
```

## Perguntar: `Platform`

A Feirinha tem o botão “como chegar”. Cada sistema abre o mapa com um endereço próprio:

```ts src/mapa/link-do-mapa.ts
import { Platform } from 'react-native';

type Lugar = { nome: string; latitude: number; longitude: number };

export function linkDoMapa({ nome, latitude, longitude }: Lugar): string {
  const ponto = `${latitude},${longitude}`;
  const rotulo = encodeURIComponent(nome);

  return Platform.select({
    ios: `https://maps.apple.com/?ll=${ponto}&q=${rotulo}`,
    android: `geo:0,0?q=${ponto}(${rotulo})`,
    default: `https://www.google.com/maps/search/?api=1&query=${ponto}`,
  });
}
```

`Platform.select` procura nesta ordem:

| No celular | Na web |
| --- | --- |
| 1. `ios` ou `android` | 1. `web` |
| 2. `native` | 2. `default` |
| 3. `default` | |

Para uma condição só, `Platform.OS === 'android'` basta.

## A versão do sistema

`Platform.Version` tem uma pegadinha. No Android é um **número**, o nível da API, como `36`. No iPhone é um **texto**, como `'26.1'`:

```ts src/plataforma/versao.ts
import { Platform } from 'react-native';

export function versaoPrincipal(): number {
  return typeof Platform.Version === 'number' ? Platform.Version : Number.parseInt(Platform.Version, 10);
}
```

Prefira perguntar pelo **recurso**, e não pela versão. Muitas bibliotecas do Expo têm um `isAvailableAsync()` para isso.

## Trocar a peça: arquivos separados

O menu da barraca, no iPhone, usa a folha de opções do sistema. No Android, um alerta. Um `if` com vinte linhas de cada lado fica ruim de ler. Melhor ter dois arquivos com o **mesmo nome** e o mesmo contrato:

```arvore
src/menu
├── menu.ts          # vale para todos
├── menu.ios.ts      # vence no iPhone
└── tipos.ts         # o contrato
```

```ts src/menu/tipos.ts
export type Opcao = { texto: string; aoEscolher: () => void };
export type AbrirMenu = (titulo: string, opcoes: Opcao[]) => void;
```

```ts src/menu/menu.ts
import { Alert } from 'react-native';
import type { AbrirMenu } from './tipos';

export const abrirMenu: AbrirMenu = (titulo, opcoes) => {
  Alert.alert(titulo, undefined, opcoes.map((o) => ({ text: o.texto, onPress: o.aoEscolher })), { cancelable: true });
};
```

```ts src/menu/menu.ios.ts
import { ActionSheetIOS } from 'react-native';
import type { AbrirMenu } from './tipos';

export const abrirMenu: AbrirMenu = (titulo, opcoes) => {
  ActionSheetIOS.showActionSheetWithOptions(
    { title: titulo, options: [...opcoes.map((o) => o.texto), 'Cancelar'], cancelButtonIndex: opcoes.length },
    (indice) => opcoes[indice]?.aoEscolher(),
  );
};
```

Quem usa escreve `import { abrirMenu } from './menu/menu'`, sem o sufixo. O [Metro](/conceitos/metro-o-empacotador-no-react-native) escolhe: primeiro o do sistema, depois `.native`, depois o arquivo sem sufixo.

O tipo `AbrirMenu` nos dois arquivos é a trava. O TypeScript lê o `menu.ts` quando confere quem importa. Sem o tipo declarado, o `menu.ios.ts` pode sair diferente e ninguém avisa.

> [!nao] Usar o `Alert` com muitas opções
>
> No Android, o alerta mostra no máximo três botões. Para mais que isso, desenhe a lista em um [modal](/conceitos/modal-no-react-native).

## O que vai para o celular

Será que a pessoa com Android carrega o código do iPhone à toa? Empacotamos para Android uma tela com os três jeitos e procuramos os textos dentro do pacote:

| Escrevemos | Achado no pacote de Android |
| --- | --- |
| `if (Platform.OS === 'ios')` | Só o lado do Android |
| `Platform.select({ ios, android, default })` | Só o valor do Android |
| `m.ios.ts`, `m.native.ts`, `m.ts` | Só o `m.native.ts` |

O empacotador sabe para quem está montando e corta o resto. Isso vale na versão de produção.

## Qual usar

> [!sim] Um valor ou uma linha
>
> `Platform.select` ou `Platform.OS`, no lugar.

> [!sim] Um componente ou uma função inteira
>
> Arquivos separados.

> [!nao] Condições em cada tela
>
> Se `Platform.OS === 'ios'` aparece dez vezes pelo mesmo motivo, junte em uma função com nome, como `linkDoMapa`.

> [!atencao] Teste nos dois
>
> O Jest do Expo simula o iPhone por padrão. Um erro no arquivo do Android passa em todos os testes. O pacote `jest-expo` traz a configuração `jest-expo/universal`, que roda cada teste em todas as plataformas.
