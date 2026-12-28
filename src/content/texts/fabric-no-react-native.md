> [!definicao]
>
> O **Fabric** é o **desenhista** (*renderer*) do React Native. Ele recebe do React a descrição da tela, calcula onde cada coisa fica e pede ao Android ou ao iOS que crie, mude ou apague peças.

> [!analogia] O jogo dos sete erros
>
> Você recebe dois desenhos quase iguais e procura as **diferenças**. Não descreve o desenho inteiro: diz “o chapéu mudou de cor, sumiu um passarinho”. O Fabric joga isso a cada mudança. Ele guarda o desenho de antes, recebe o de agora, compara, e manda ao pintor só a lista do que está diferente. O pintor não refaz o quadro.

```animacao
sete-erros-rn
```

## Três árvores

A mesma tela existe em três formas:

| Árvore | Onde mora | O que é |
| --- | --- | --- |
| Do React | JavaScript | O que os seus componentes devolveram |
| De **sombra** (*shadow tree*) | C++ | Uma cópia em dados, com tamanho e posição |
| Nativa | Android ou iOS | As peças que a pessoa vê |

A do meio é a novidade. É um rascunho completo da tela que não é a tela. Compará-lo é barato. Criar peça nativa é caro.

## Três passos

**De um componente a um pixel**

```fluxo
Calcular (render): o React chama seus componentes e cria os nós de sombra
Medir (commit): o Yoga calcula a posição e o tamanho de cada nó
Montar (mount): compara com a árvore anterior e aplica a diferença
```

- O **Yoga** é o motor de Flexbox. Para um texto, ele pergunta ao sistema “quanto isto ocupa, nesta fonte?”.
- Os dois primeiros passos costumam rodar na [thread do JavaScript ou em segundo plano](/conceitos/as-threads-do-aplicativo-no-react-native).
- O terceiro roda na **principal**, porque só ela mexe na tela.

## Uma mudança pequena

Na lista abaixo, a pessoa favorita o morango. Muda **uma** cor:

```tsx linha-do-produto.tsx
import { StyleSheet, Text, View } from 'react-native';

export function LinhaDoProduto({ nome, favorito }: { nome: string; favorito: boolean }) {
  return (
    <View style={estilos.margem}>
      <View style={estilos.linha}>
        <View style={[estilos.bolinha, { backgroundColor: favorito ? '#c2255c' : '#ddd' }]} />
        <Text>{nome}</Text>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  margem: { paddingVertical: 8 },
  linha: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  bolinha: { width: 12, height: 12, borderRadius: 6 },
});
```

A árvore de sombra é **imutável**: ninguém a altera. O Fabric copia a bolinha com a cor nova e copia os pais dela até a raiz. O texto e todas as outras linhas são **os mesmos nós**, aproveitados. Depois compara, e a lista de tarefas para a thread principal tem um item só:

```text O que chega ao sistema
atualizar a bolinha: backgroundColor = #c2255c
```

A imutabilidade tem outro prêmio. Como ninguém mexe na árvore velha, duas threads podem ler ao mesmo tempo, e o React pode **largar um cálculo no meio** se algo mais urgente chegar.

## As Views que somem

Olhe de novo: `margem` e `linha` só arrumam espaço. Não têm cor, borda nem toque. Criar uma peça nativa para cada uma seria desperdício. O Fabric calcula o espaço que elas dão e **não cria** as duas. O nome disso é *view flattening*, achatar.

Uma `View` vira peça de verdade quando precisa aparecer ou ser encontrada:

```ramos
Esta View vira peça nativa?
Só padding, margem, flex, gap: some
Fundo, borda ou sombra: vira
Opacidade, transform ou zIndex com posição: vira
Toque, acessibilidade ou testID: vira
collapsable={false}: vira, porque você mandou
```

A lista foi tirada do código do React Native 0.88. Segundo a documentação do projeto, uma tela típica de produção tem de 600 a 1.000 nós de sombra e termina com perto de 200 peças.

> [!sim] `collapsable={false}` quando o código nativo procura a peça
>
> Uma biblioteca que mede ou captura uma `View` precisa que ela exista. Se a captura vem vazia só em alguns casos, a `View` foi achatada.

> [!nao] Tirar Views “para ficar leve”
>
> Boa parte já some sozinha. Mexa na estrutura quando ela confunde quem lê, ou quando você mediu.

## Medir na hora

Como a árvore de sombra está na memória do próprio processo, o JavaScript pode perguntar uma medida e receber **na mesma linha**. É o que o `useLayoutEffect` com `measure` faz, no exemplo do balão em [da ponte à nova arquitetura](/conceitos/da-ponte-antiga-a-nova-arquitetura-no-react-native).

## Quando fica lento

O Fabric faz a parte dele depressa. O que você controla:

- **quantos componentes rodam** para descobrir uma mudança pequena. Isso é o passo 1, e é [seu](/conceitos/renderizacoes-desnecessarias-no-react-native);
- **quantas peças nascem de uma vez**. Abrir uma tela com 300 linhas prontas cria 300 linhas no passo 3. Use uma [lista](/conceitos/flatlist-no-react-native);
- **quantas vezes o tamanho muda**. Animar `height` refaz o passo 2 a cada quadro. Animar `transform` pula direto para a peça.

> [!atencao] O `testID` muda a árvore
>
> Ele obriga a `View` a existir. Isso não estraga nada, mas explica um mistério: a captura de tela que falhava no aplicativo e funcionava no teste. O teste tinha um `testID`, e o aplicativo não.
