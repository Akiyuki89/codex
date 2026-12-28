> [!definicao]
>
> Um **modal como rota** é uma tela comum, um arquivo em `src/app`, **apresentada** por cima da anterior. Para o código, é uma tela. Para a pessoa, é uma folha que sobe, resolve uma coisa e desce.

> [!analogia] Parênteses numa conversa
>
> “Fui à feira com a Ana (aquela minha prima, que mora em Santos) e compramos morango.” O parêntese **interrompe**, acrescenta e **fecha**, e a frase continua exatamente de onde estava. Se ninguém fecha o parêntese, o ouvinte se perde. O modal é um parêntese: abre sobre a tela, resolve um detalhe e devolve a pessoa ao mesmo ponto.

```animacao
parenteses-na-conversa-rn
```

## Do Modal ao arquivo

O [componente Modal](/conceitos/modal-no-react-native) serve para uma pergunta rápida. Ele começa a apertar quando:

- há **mais de um passo** lá dentro, e o voltar deveria ir ao passo anterior;
- alguém precisa abri-lo por um **link** ou uma notificação;
- ele tem busca, teclado e lista, e virou uma tela inteira presa em outra.

Aí, vire uma rota. O arquivo é igual a qualquer outro, e a **apresentação** fica no layout:

```tsx src/app/_layout.tsx
import { Stack } from 'expo-router';

export const unstable_settings = { anchor: 'index' };

export default function Raiz() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Feira' }} />
      <Stack.Screen name="escolher-barraca" options={{ presentation: 'modal', title: 'Escolher barraca' }} />
      <Stack.Screen
        name="filtros"
        options={{
          presentation: 'formSheet',
          sheetAllowedDetents: [0.4, 0.9],
          sheetGrabberVisible: true,
          headerShown: false,
        }}
      />
    </Stack>
  );
}
```

Abre-se como qualquer tela: `<Link href="/filtros">Filtrar</Link>`.

| `presentation` | O que faz |
| --- | --- |
| `card` | A tela comum da pilha. É o padrão |
| `modal` | No iPhone, sobe e deixa a borda da anterior aparecendo. No Android, sobe por cima |
| `formSheet` | A folha que para em alturas combinadas |
| `transparentModal` | Por cima, deixando ver a de baixo |
| `fullScreenModal` | Cobre tudo e não fecha com um puxão |

O **`sheetAllowedDetents`** são as alturas em que a folha para: 40% e 90% da tela. Com `'fitToContents'`, ela tem o tamanho do que está dentro.

## A tela de dentro

```tsx src/app/filtros.tsx
import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

export default function Filtros() {
  const router = useRouter();

  const aplicar = () => {
    router.dismissTo({ pathname: '/', params: { tipo: 'frutas' } });
  };

  const fechar = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <View style={{ padding: 24, gap: 16 }}>
      <Pressable role="button" onPress={aplicar}>
        <Text>Só frutas</Text>
      </Pressable>
      <Pressable role="button" onPress={fechar}>
        <Text>Fechar</Text>
      </Pressable>
    </View>
  );
}
```

- **`aplicar`** volta à tela de baixo e entrega o filtro [como parâmetro](/conceitos/parametros-entre-telas-no-react-native). Ela não é recriada: só recebe o valor novo.
- **`fechar`** confere se **há** para onde voltar.

## Quando o modal é a primeira tela

Um link abre `feirinha://filtros` com o aplicativo fechado. Embaixo do modal não há nada: o `back()` não tem destino, e a pessoa fica presa. O **`anchor: 'index'`**, no layout, resolve. Ele diz: “quando alguém entrar por fora, ponha o início por baixo”. Medimos os dois casos:

| Entrou por um link | A pilha | Dá para voltar? |
| --- | --- | --- |
| Sem `anchor` | filtros | Não |
| Com `anchor` | início › filtros | Sim |

> [!sim] Uma tarefa com começo e fim
>
> Escolher uma barraca, escrever uma avaliação, filtrar.

> [!nao] O fluxo principal
>
> Produto e sacola são lugares onde se anda para a frente e para trás. Uma pilha comum explica melhor.

> [!nao] Modal sobre modal sobre modal
>
> A pessoa perde a conta dos parênteses. Se há passos, ponha uma **pilha dentro** do modal: uma pasta com `_layout.tsx`, apresentada como `modal`.

> [!atencao] O puxão que joga tudo fora
>
> No iPhone, o modal fecha com um arrasto para baixo, sem querer. Se há texto digitado, segure com o `usePreventRemove`, do artigo sobre [o botão voltar](/conceitos/o-botao-voltar-do-android-no-react-native). E no Android, onde não há puxão, sempre ponha um botão de fechar.
