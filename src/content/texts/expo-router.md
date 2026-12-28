> [!definicao]
>
> O **Expo Router** é quem leva a pessoa de uma tela a outra. Ele olha a pasta `src/app`: **cada arquivo é uma tela**, e o caminho do arquivo é o **endereço** dela. Você não escreve uma lista de telas em lugar nenhum.

> [!analogia] Os números dos quartos do hotel
>
> No hotel, o 304 fica no **terceiro andar, quarta porta**. Ninguém pede um mapa: o número já é o caminho. O hóspede novo acha sozinho, o entregador também, e dá para mandar alguém direto para lá por telefone. A pasta `src/app` é o prédio. O nome do arquivo é o número na porta.

```animacao
quartos-do-hotel-rn
```

## Do arquivo ao endereço

```arvore
src/app/
├── _layout.tsx  # a moldura: não é uma tela
├── index.tsx  # /
├── sacola.tsx  # /sacola
├── barraca/
│   └── [id].tsx  # /barraca/7, /barraca/12
└── +not-found.tsx  # endereço que não existe
```

- **`index`** é a porta de entrada da pasta.
- **Colchetes** marcam a parte que muda. O arquivo `[id].tsx` atende a **todas** as barracas.
- Nomes que começam com `_` ou `+` são peças do próprio Router.

## Ir para outra tela

Com um toque em um texto ou botão, use **`Link`**:

```tsx src/app/index.tsx
import { Link } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

export default function Inicio() {
  return (
    <View>
      <Link href="/sacola">Ver a sacola</Link>

      <Link href="/barraca/7" asChild>
        <Pressable>
          <Text>Barraca da Dona Cida</Text>
        </Pressable>
      </Link>
    </View>
  );
}
```

O `Link` desenha um texto. Com **`asChild`**, ele empresta o toque para a peça que você puser dentro.

Quando a troca acontece **depois de alguma coisa**, como gravar um pedido, use o **`useRouter`**:

```tsx src/app/sacola.tsx
import { useRouter } from 'expo-router';
import { Pressable, Text } from 'react-native';

async function enviarPedido() {
  return { id: 'p42' };
}

export default function Sacola() {
  const router = useRouter();

  const fechar = async () => {
    const pedido = await enviarPedido();
    router.replace(`/pedido/${pedido.id}`);
  };

  return (
    <Pressable role="button" onPress={fechar}>
      <Text>Fechar pedido</Text>
    </Pressable>
  );
}
```

## Os quatro verbos

As telas ficam **empilhadas**, uma sobre a outra. Cada verbo mexe na pilha de um jeito. Isto é o que acontece em um projeto de verdade, partindo do início:

| Chamada | A pilha depois |
| --- | --- |
| `push('/barraca/7')` | início › barraca 7 |
| `push('/barraca/7')` de novo | início › barraca 7 › **barraca 7** |
| `navigate('/barraca/7')` | Igual: já estava nela |
| `navigate('/sacola')` | início › barraca 7 › barraca 7 › sacola |
| `replace('/pedido/p42')` | início › barraca 7 › barraca 7 › **pedido** |
| `back()` | início › barraca 7 › barraca 7 |
| `dismissTo('/')` | início |

- **`navigate`** é o do dia a dia, e é o que o `Link` faz. Dois toques rápidos não abrem a mesma tela duas vezes.
- **`replace`** tira a tela atual do caminho. Depois de fechar o pedido, o voltar não pode cair na sacola já enviada.
- **`dismissTo`** volta até uma tela que está embaixo e descarta as de cima. Um `navigate('/')` **empilharia** outro início.

> [!nao] Navegar durante o desenho
>
> Chamar `router.replace()` solto no corpo do componente dispara a cada render. Para “se não pode estar aqui, vá para lá”, desenhe `<Redirect href="/entrar" />`, ou use [rotas protegidas](/conceitos/rotas-protegidas-por-login-no-react-native).

## O endereço errado

```tsx src/app/+not-found.tsx
import { Link, Stack } from 'expo-router';
import { Text, View } from 'react-native';

export default function NaoExiste() {
  return (
    <View>
      <Stack.Screen options={{ title: 'Não achamos' }} />
      <Text>Esta página não existe mais.</Text>
      <Link href="/">Voltar ao início</Link>
    </View>
  );
}
```

Um link antigo no grupo da família cai aqui, em vez de derrubar o aplicativo.

> [!sim] A tela fina
>
> O arquivo em `src/app` lê o endereço, chama um componente e pronto. O resto mora em outra pasta, e você consegue [testar sem navegação](/conceitos/telas-sem-regra-de-negocio-no-react-native).

> [!nao] Guardar outras coisas em src/app
>
> Um `cores.ts` ou um teste ali dentro vira tela, ou dá um aviso esquisito.

> [!atencao] Um vizinho com nome parecido
>
> O **React Navigation** é a biblioteca que o Expo Router usava por baixo. Desde o SDK 56, o Router tem a sua própria cópia, e os dois não se misturam: um `useNavigation` importado de `@react-navigation/native` não enxerga as telas do Router. Importe sempre de `expo-router`.
