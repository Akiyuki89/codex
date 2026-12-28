> [!definicao]
>
> O **[TypeScript](/tecnologias/typescript)** é JavaScript com **etiquetas de tipo**: esta prop é um texto, aquela é um número. O editor avisa do engano enquanto você digita, antes de o celular ver qualquer coisa.

> [!analogia] O brinquedo de encaixar formas
>
> A criança tem um cubo com buracos: um redondo, um quadrado, um em estrela. A estrela **não entra** no redondo, por mais que ela empurre. Ninguém precisou explicar a regra: o buraco explica. Um tipo é o formato do buraco. Você descobre o engano na mão, e não com o brinquedo já montado.

```animacao
formas-de-encaixar-rn
```

## O erro aparece no editor

```tsx produto.tsx
import { Text, View } from 'react-native';

type Props = {
  nome: string;
  precoEmCentavos: number;
  organico?: boolean;
};

export function Produto({ nome, precoEmCentavos, organico = false }: Props) {
  const preco = (precoEmCentavos / 100).toFixed(2).replace('.', ',');

  return (
    <View>
      <Text>{nome}</Text>
      <Text>R$ {preco}</Text>
      {organico && <Text>Orgânico</Text>}
    </View>
  );
}
```

O `?` diz que a prop pode faltar. Agora, dois usos errados:

```tsx errado.tsx
<Produto nome="Morango" precoEmCentavos="1200" />
<Produto nome="Morango" />
```

```text O que o tsc responde
error TS2322: Type 'string' is not assignable to type 'number'.
error TS2741: Property 'precoEmCentavos' is missing in type '{ nome: string; }' but required in type 'Props'.
```

Sem tipos, o primeiro caso mostraria um preço certo por sorte, e um dia o cálculo do total juntaria textos em vez de somar.

## Os tipos do dia a dia

| Para | Tipo | De onde vem |
| --- | --- | --- |
| O conteúdo entre as etiquetas | `ReactNode` | `react` |
| Um estilo de caixa vindo de fora | `StyleProp<ViewStyle>` | `react-native` |
| Um estilo de texto vindo de fora | `StyleProp<TextStyle>` | `react-native` |
| Todas as props de uma peça pronta | `PressableProps`, `TextInputProps`… | `react-native` |
| Guardar uma referência | `TextInputInstance`, `ViewInstance`… | `react-native` |

Juntos, em um campo de texto da Feirinha:

```tsx campo.tsx
import { Text, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';

type Props = TextInputProps & {
  rotulo: string;
  estiloDaCaixa?: StyleProp<ViewStyle>;
};

export function Campo({ rotulo, estiloDaCaixa, ...resto }: Props) {
  return (
    <View style={estiloDaCaixa}>
      <Text>{rotulo}</Text>
      <TextInput accessibilityLabel={rotulo} {...resto} />
    </View>
  );
}
```

O `Campo` aceita **tudo** o que o `TextInput` aceita, mais duas props suas. Se o React Native ganhar uma opção nova, o seu componente a ganha junto.

O `ViewStyle` e o `TextStyle` são diferentes de propósito. Uma `View` não tem letras, então `fontSize` nela é erro, e o editor diz.

## Referências

Uma **referência** (*ref*) é um jeito de falar direto com a peça: dar foco a um campo, rolar até o fim. O tipo é o nome da peça mais `Instance`:

```tsx busca.tsx
import { useRef } from 'react';
import { Pressable, Text, TextInput, View, type TextInputInstance } from 'react-native';

export function Busca() {
  const campo = useRef<TextInputInstance>(null);

  return (
    <View>
      <TextInput ref={campo} placeholder="Buscar na feira" />
      <Pressable onPress={() => campo.current?.focus()}>
        <Text>Buscar</Text>
      </Pressable>
    </View>
  );
}
```

O `?.` existe porque, antes de a tela aparecer, `current` ainda é `null`.

> [!nao] `useRef<TextInput>(null)`
>
> Era assim até a versão 0.86, e você vai achar em muitos tutoriais. Desde a 0.87, os tipos saem direto do código do React Native, `TextInput` é uma função, e essa linha dá erro. Troque por `TextInputInstance`.

## Só pela porta da frente

A mesma mudança fechou os atalhos. Importar de um caminho interno, como `react-native/Libraries/…`, agora é erro de tipo. O que não sai de `'react-native'` não é seu para usar, e pode sumir em qualquer versão.

Se uma biblioteca antiga ainda depende disso, há uma saída temporária no `tsconfig.json`, que será retirada:

```json tsconfig.json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "customConditions": ["react-native", "react-native-legacy-deep-imports"]
  }
}
```

## Quem confere, e quando

O [Metro](/conceitos/metro-o-empacotador-no-react-native) **apaga** os tipos e segue em frente. Ele não confere nada: o aplicativo abre com cem erros de tipo. Quem confere é o editor e este comando:

```bash
npx tsc --noEmit
```

> [!sim] Rode o `tsc` no servidor de integração
>
> Junto com os testes, a cada mudança enviada. Senão, o erro que só o seu colega viu no editor dele chega à loja.

> [!nao] Resolver com `any`
>
> Ele tampa o buraco do brinquedo: tudo entra, e nada é conferido. Para um dado de forma desconhecida, use `unknown` e [confira o formato](/conceitos/cliente-de-api-com-tipos-no-react-native).

> [!atencao] Estados que se excluem
>
> Em vez de `carregando`, `erro` e `dados` soltos, que permitem combinações impossíveis, use um tipo só: `{ fase: 'buscando' } | { fase: 'erro'; motivo: string } | { fase: 'pronto'; produtos: Produto[] }`. O TypeScript obriga a tela a tratar cada caso, e nenhum dado aparece fora de hora.
