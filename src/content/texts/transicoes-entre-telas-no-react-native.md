> [!definicao]
>
> Uma **transição** é o que se vê entre uma tela e a próxima. Na [pilha](/conceitos/pilha-abas-e-gaveta-no-react-native) do Expo Router, quem a faz é o **sistema**, com a mesma animação dos aplicativos nativos. Você escolhe **qual**, e quase nunca precisa desenhar uma.

> [!analogia] O corte de cena no cinema
>
> A câmera **desliza** para o lado: é o mesmo lugar, um passo adiante. A tela **escurece** e volta: passou o tempo, é outro lugar. A câmera **se aproxima** de uma carta na mesa até a carta encher a tela: é a mesma carta, de perto. O público nunca estudou cinema e entende tudo. O corte conta **onde** você está.

```animacao
corte-de-cena-rn
```

## O que cada movimento diz

| Movimento | Conta | `animation` |
| --- | --- | --- |
| Entra pelo lado | “Mais fundo no mesmo assunto” | `default` |
| Sobe de baixo | “Uma tarefa à parte; termine ou feche” | `slide_from_bottom`, ou um [modal](/conceitos/modais-como-rotas-no-react-native) |
| Esmaece | “Outro lugar, sem hierarquia” | `fade` |
| Nenhum | “É a mesma tela, com outra parte” | `none` |

```tsx src/app/_layout.tsx
import { Stack } from 'expo-router';

export default function Raiz() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Feirinha' }} />
      <Stack.Screen name="barraca/[id]" options={{ title: 'Barraca' }} />
      <Stack.Screen name="filtros" options={{ title: 'Filtros', presentation: 'modal' }} />
      <Stack.Screen
        name="pedido-feito"
        options={{ headerShown: false, animation: 'fade', gestureEnabled: false }}
      />
    </Stack>
  );
}
```

O `default` é diferente em cada sistema: no iPhone, desliza; no Android, segue a versão do aparelho. **Deixe assim** sempre que puder. A pessoa já aprendeu esse movimento em todos os outros aplicativos.

O pedido feito é um caso à parte. A compra acabou, e voltar com o dedo levaria ao pagamento. O `gestureEnabled: false` desliga o gesto no iPhone. No Android, trate o [botão voltar](/conceitos/o-botao-voltar-do-android-no-react-native).

## Por que ela não engasga

A transição da pilha nativa roda **fora** do JavaScript. Mesmo que a tela nova demore a montar, o movimento é liso. O que pode acontecer é ela chegar **vazia** e encher depois, com um pulo. Três cuidados:

- **Desenhe algo no primeiro render.** O nome e a foto já estavam na lista: passe, ou leia do [cache](/conceitos/tanstack-query-no-react-native).
- **Adie o pesado.** O mapa e o gráfico podem vir [depois da transição](/conceitos/adiar-o-que-nao-e-urgente-no-react-native).
- **Reserve o lugar** do que ainda vem, para nada pular.

```tsx src/use-transicao-acabou.ts
import { useNavigation } from 'expo-router';
import type { NativeStackNavigationProp } from 'expo-router/native-stack';
import type { ParamListBase } from 'expo-router/react-navigation';
import { useEffect, useState } from 'react';

export function useTransicaoAcabou() {
  const navegacao = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const [acabou, setAcabou] = useState(false);

  useEffect(
    () =>
      navegacao.addListener('transitionEnd', ({ data }) => {
        if (!data.closing) setAcabou(true);
      }),
    [navegacao],
  );
  return acabou;
}
```

## A foto que cresce

O cartão da lista vira a capa da tela seguinte. É o **elemento compartilhado**, e ainda há dois caminhos imaturos:

- **`Link.AppleZoom`**, do Expo Router: usa o zoom do próprio iPhone, do iOS 18 em diante. Está em **alpha**, e no Android vira uma navegação comum.
- **`sharedTransitionTag`**, do Reanimated: nos dois sistemas, mas **experimental**, atrás de uma opção desligada.

```tsx cartao-com-zoom.tsx
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, Text } from 'react-native';

export function CartaoComZoom({ id, nome, foto }: { id: string; nome: string; foto: string }) {
  return (
    <Link href={{ pathname: '/barraca/[id]', params: { id } }} asChild>
      <Pressable>
        <Link.AppleZoom>
          <Image source={foto} style={{ width: 160, height: 120, borderRadius: 12 }} />
        </Link.AppleZoom>
        <Text>{nome}</Text>
      </Pressable>
    </Link>
  );
}
```

O primeiro é uma boa escolha: quem tem, ganha; quem não tem, não perde nada.

## O gesto faz parte

No iPhone, voltar é **arrastar** da borda. A pessoa pode começar, desistir no meio e soltar. No Android novo, o gesto mostra uma **prévia** da tela de trás. Uma animação feita à mão costuma esquecer isso: o movimento é bonito na ida e quebra na volta.

> [!nao] Trocar por uma sua só para ficar diferente
>
> É a parte do aplicativo que a pessoa vê centenas de vezes. Na décima, o efeito especial já é demora.

> [!sim] Trocar quando o sentido é outro
>
> Entrar e sair da conta, por exemplo, pede `fade`: não é “mais fundo”, é outro lugar.

> [!atencao] Teste o caminho de volta, no meio do caminho
>
> Comece a voltar e desista. Toque duas vezes rápido no cartão. Volte antes de a tela terminar de entrar. Ligue **reduzir movimento** e veja se o sistema troca por esmaecer. É ali que as transições quebram.
