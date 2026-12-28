> [!definicao]
>
> Um **widget** é um cartão do seu aplicativo na tela inicial. Uma **Live Activity** é um cartão **temporário** na tela bloqueada e na Dynamic Island do iPhone, para algo que está acontecendo agora. O **`expo-widgets`** faz os dois em TypeScript.

> [!analogia] O placar fora do estádio
>
> Do lado de fora há um **placar**. Quem passa vê o resultado sem comprar ingresso. O placar não sabe de nada: alguém lá dentro **manda** os números. Ele só tem lugar para o essencial, e pode ficar uns minutos atrasado. Acabou o jogo, o placar do jogo é **desligado**. O outro, com a tabela do campeonato, fica o ano inteiro.

```animacao
placar-fora-do-estadio-rn
```

## Os dois cartões

| | Widget | Live Activity |
| --- | --- | --- |
| Quanto dura | Até a pessoa tirar | Até o fim do assunto, no máximo 8 horas |
| Quem coloca | A pessoa | O aplicativo, ou o servidor |
| Onde | iPhone e Android | Só iPhone |
| Exemplo | Próxima feira do bairro | “Pedido sendo separado” |

## Preparar

```bash
npx expo install expo-widgets
```

```json app.json (dentro de expo)
{
  "plugins": [
    [
      "expo-widgets",
      {
        "enableAndroid": true,
        "widgets": [
          {
            "name": "ProximaFeira",
            "displayName": "Próxima feira",
            "description": "Quando e onde é a próxima feira do bairro",
            "ios": { "supportedFamilies": ["systemSmall", "systemMedium"] },
            "android": { "targetCellWidth": 2, "targetCellHeight": 2 }
          }
        ]
      }
    ]
  ]
}
```

É código nativo: **não roda no Expo Go**, e cada mudança aqui pede um build.

## O widget do iPhone

```tsx src/proxima-feira.tsx
import { Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font } from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';
import { PlatformColor } from 'react-native';

type Dados = { nome: string; quando: string; endereco: string };

const ProximaFeira = (dados: Dados, ambiente: WidgetEnvironment) => {
  'widget';
  const cabeEndereco = ambiente.widgetFamily !== 'systemSmall';

  return (
    <VStack alignment="leading" modifiers={[containerBackground(PlatformColor('systemBackground'), 'widget')]}>
      <Text modifiers={[font({ size: 12 })]}>Próxima feira</Text>
      <Text modifiers={[font({ size: 18, weight: 'bold' })]}>{dados.nome}</Text>
      <Text>{dados.quando}</Text>
      {cabeEndereco && <Text>{dados.endereco}</Text>}
    </VStack>
  );
};

export default createWidget('ProximaFeira', ProximaFeira, { nome: 'Abra a Feirinha', quando: '', endereco: '' });
```

O **`'widget'`** na primeira linha separa essa função do resto. Ela vai rodar em **outro lugar**, sem o seu aplicativo. Por isso:

- Nada de `useState`, `useEffect`, `fetch` nem `Context`.
- Nada de fora da função. Até uma `const` do mesmo arquivo, declarada acima, **não existe** lá, e o erro só aparece no aparelho.
- Os componentes vêm do `@expo/ui`, e não do `react-native`. São peças do SwiftUI, e a `View` não serve.
- O `containerBackground` é obrigatório do iOS 17 em diante. Sem ele, aparece uma mensagem de erro no lugar do seu layout.

## O widget do Android

As peças são outras, do Jetpack Compose. Com o final `.android.tsx`, o Metro escolhe o arquivo certo, e o resto do aplicativo não percebe:

```tsx src/proxima-feira.android.tsx
import { Column, Text } from '@expo/ui/jetpack-compose';
import { padding } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';

type Dados = { nome: string; quando: string; endereco: string };

const ProximaFeira = (dados: Dados) => {
  'widget';
  return (
    <Column modifiers={[padding(16, 16, 16, 16)]}>
      <Text>Próxima feira</Text>
      <Text>{dados.nome}</Text>
      <Text>{dados.quando}</Text>
    </Column>
  );
};

export default createWidget('ProximaFeira', ProximaFeira, { nome: 'Abra a Feirinha', quando: '', endereco: '' });
```

## Mandar os dados

```ts src/atualizar-widget.ts
import ProximaFeira from './proxima-feira';

type Feira = { nome: string; inicio: Date; endereco: string };

export function atualizarWidget(feiras: Feira[], agora = new Date()) {
  const proxima = feiras
    .filter((feira) => feira.inicio > agora)
    .sort((a, b) => a.inicio.getTime() - b.inicio.getTime())[0];

  ProximaFeira.updateSnapshot({
    nome: proxima?.nome ?? 'Nenhuma feira marcada',
    quando: proxima ? proxima.inicio.toLocaleString('pt-BR', { weekday: 'long', hour: '2-digit', minute: '2-digit' }) : '',
    endereco: proxima?.endereco ?? '',
  });
}
```

O texto já vai **pronto**. Chame depois de cada sincronização, e também na [tarefa em segundo plano](/conceitos/tarefas-em-segundo-plano-no-react-native).

No iPhone há ainda o `updateTimeline`, que entrega uma lista de cartões com hora para cada um aparecer. Assim ele muda sozinho, sem acordar o aplicativo.

## O pedido ao vivo

```tsx src/pedido-ao-vivo.tsx
import { Image, Text, VStack } from '@expo/ui/swift-ui';
import { font, padding } from '@expo/ui/swift-ui/modifiers';
import { createLiveActivity } from 'expo-widgets';

type Dados = { fase: string; minutos: number };

const PedidoAoVivo = (dados: Dados) => {
  'widget';
  return {
    banner: (
      <VStack modifiers={[padding({ all: 12 })]}>
        <Text modifiers={[font({ weight: 'bold' })]}>{dados.fase}</Text>
        <Text>{`Pronto em ${dados.minutos} min`}</Text>
      </VStack>
    ),
    compactLeading: <Image systemName="basket.fill" />,
    compactTrailing: <Text>{`${dados.minutos} min`}</Text>,
    minimal: <Image systemName="basket.fill" />,
  };
};

export default createLiveActivity('PedidoAoVivo', PedidoAoVivo);
```

```ts src/acompanhar-pedido.ts
import PedidoAoVivo from './pedido-ao-vivo';

export async function acompanhar(pedido: { id: number; fase: string; minutos: number; pronto: boolean }) {
  const [aberta] = PedidoAoVivo.getInstances();
  const dados = { fase: pedido.fase, minutos: pedido.minutos };

  if (pedido.pronto) return aberta?.end('default', dados);
  if (aberta) return aberta.update(dados);
  PedidoAoVivo.start(dados, `feirinha://pedidos/${pedido.id}`);
}
```

- **`getInstances`** acha a que já existe. Ela **sobrevive** ao aplicativo: sem isso, reabrir criaria uma segunda.
- O segundo argumento do `start` é o [link](/conceitos/deep-links-e-links-universais-no-react-native) que abre com o toque.
- Com o aplicativo fechado, quem atualiza é o seu **servidor**, por push direto da Apple, com o `getPushToken()` da atividade.

> [!nao] Uma Live Activity para promoção
>
> A Apple proíbe usar para propaganda. É para algo que a pessoa **começou** e que tem fim.

> [!sim] Pense no tamanho
>
> Um número e uma palavra. Se precisar de parágrafo, é uma tela.

> [!atencao] Tela bloqueada é tela pública
>
> O widget e a atividade aparecem sem senha. Nada de saldo, endereço de casa ou nome de remédio. E teste nos dois temas e no modo monocromático da tela de bloqueio, onde o verde da sua marca vira cinza.
