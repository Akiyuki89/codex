> [!definicao]
>
> O **`LayoutAnimation`** faz a **próxima** mudança de posição ou de tamanho acontecer aos poucos. Você não diz o que animar. Diz só: “a próxima vez que algo mudar de lugar, deslize”.

> [!analogia] As cadeiras que se ajeitam sozinhas
>
> Em uma roda de cadeiras, chega mais uma pessoa. Sem combinar nada, as cadeiras dão um **pulo**: de repente estão em outro lugar, e ninguém entende o que houve. Com um aviso antes, “vai entrar gente, **cheguem devagar** para o lado”, todos deslizam. Você não disse a cada um quantos centímetros andar. E o aviso valeu **só para aquela vez**.

```animacao
cadeiras-que-se-ajeitam-rn
```

## O uso

```tsx detalhes-da-barraca.tsx
import { useState } from 'react';
import { LayoutAnimation, Pressable, Text, View } from 'react-native';

export function DetalhesDaBarraca({ resumo, completo }: { resumo: string; completo: string }) {
  const [aberto, setAberto] = useState(false);

  const alternar = () => {
    LayoutAnimation.configureNext(LayoutAnimation.create(200, 'easeInEaseOut', 'opacity'));
    setAberto((antes) => !antes);
  };

  return (
    <View style={{ gap: 8, padding: 16, backgroundColor: '#fff' }}>
      <Text>{resumo}</Text>
      {aberto && <Text>{completo}</Text>}
      <Pressable role="button" aria-expanded={aberto} onPress={alternar}>
        <Text>{aberto ? 'Ver menos' : 'Ver mais'}</Text>
      </Pressable>
    </View>
  );
}
```

O cartão cresce, o que está embaixo **desce deslizando**, e o texto novo aparece esmaecendo. O código do cartão é o mesmo de sempre. Só entrou uma linha.

Repare no que seria difícil de outro jeito: a **altura** do texto. Ninguém sabe quantos pontos ele ocupa antes de ser desenhado. O `LayoutAnimation` não precisa saber. Ele olha o **antes** e o **depois** e preenche o meio.

## As três partes

```ts src/devagar.ts
import { LayoutAnimation, type LayoutAnimationConfig } from 'react-native';

export const DEVAGAR: LayoutAnimationConfig = {
  duration: 250,
  create: { type: 'easeOut', property: 'opacity' },
  update: { type: 'spring', springDamping: 0.8 },
  delete: { type: 'easeIn', property: 'opacity' },
};

export const deslizar = () => LayoutAnimation.configureNext(DEVAGAR);
```

- **`create`**: o que **aparece**.
- **`update`**: o que já estava e **mudou** de lugar ou de tamanho.
- **`delete`**: o que **some**.

Há três prontas em `LayoutAnimation.Presets`: `easeInEaseOut`, `linear` e `spring`.

## Onde ele surpreende

**Vale para a tela inteira.** Entre o aviso e o próximo layout, se um contador lá no topo mudar de largura, ele desliza também. Chame colado no `set`, dentro do toque, e não em um `useEffect` distante.

**Não tem volta.** Tocar de novo no meio não inverte com suavidade. E não dá para ligar ao dedo. Para isso, há o [Reanimated](/conceitos/reanimated-e-worklets-no-react-native).

**Em listas longas**, uma linha removida move todas as outras. Com `FlatList` e reciclagem, costuma piscar. Prefira a animação de item da própria lista.

> [!nao] O trecho do Android em tutoriais antigos
>
> `UIManager.setLayoutAnimationEnabledExperimental(true)` era obrigatório. Na [arquitetura nova](/conceitos/da-ponte-antiga-a-nova-arquitetura-no-react-native), a única que existe hoje, não faz mais nada. Pode apagar.

## Quando escolher

> [!sim] Abrir e fechar um cartão, um aviso que entra no topo, um campo que aparece no formulário
>
> Uma linha, nada instalado.

> [!sim] Protótipo
>
> Dá vida à tela em minutos.

> [!nao] O movimento é a estrela
>
> Sequência, mola, gesto, interrupção. Aqui você não controla nada disso.

## Quem pediu menos movimento

O sistema tem a opção **reduzir movimento**, e o `LayoutAnimation` não a consulta. Confira você:

```tsx src/use-deslizar.ts
import { useEffect, useRef } from 'react';
import { AccessibilityInfo } from 'react-native';
import { deslizar } from './devagar';

export function useDeslizar() {
  const menos = useRef(false);

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then((valor) => {
      menos.current = valor;
    });
    const escuta = AccessibilityInfo.addEventListener('reduceMotionChanged', (valor) => {
      menos.current = valor;
    });
    return () => escuta.remove();
  }, []);

  return () => {
    if (!menos.current) deslizar();
  };
}
```

> [!atencao] Animação que ninguém percebe é a que deu certo
>
> Ela serve para **explicar** o que mudou: este cartão cresceu, aquele desceu. Entre 150 e 300 milissegundos bastam. Se a pessoa **espera** a animação acabar para continuar, ela está atrapalhando.
