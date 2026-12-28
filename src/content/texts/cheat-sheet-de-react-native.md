> [!definicao]
>
> Uma página para **consultar**, e não para aprender. Vale para o React Native 0.88 com o Expo SDK 58. Os comandos estão na [segunda cola](/conceitos/cheat-sheet-do-expo-e-da-eas).

> [!analogia] Os lembretes na porta do armário
>
> Do lado de dentro da porta da cozinha há uma folha presa com fita: “arroz, 2 de água para 1”, “forno de bolo, 180”. Não é livro de receitas. Quem nunca cozinhou não aprende ali. Mas quem cozinha todo dia abre a porta, bate o olho e **continua**, sem sujar o livro de farinha.

```animacao
lembretes-rn
```

## Um componente inteiro

```tsx src/sacola/linha.tsx
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = { nome: string; maximo?: number; aoMudar: (quantidade: number) => void };

export function Linha({ nome, maximo = 10, aoMudar }: Props) {
  const [quantidade, setQuantidade] = useState(1);
  const cheio = quantidade >= maximo;

  function somar() {
    setQuantidade(quantidade + 1);
    aoMudar(quantidade + 1);
  }

  return (
    <View style={estilos.linha}>
      <Text style={estilos.nome} numberOfLines={1}>
        {nome}
      </Text>
      <Text>{quantidade}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Mais ${nome}`}
        disabled={cheio}
        hitSlop={8}
        onPress={somar}
        style={({ pressed }) => [estilos.botao, pressed && estilos.apertado]}
      >
        <Text>+</Text>
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
  nome: { flex: 1, fontSize: 16 },
  botao: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  apertado: { opacity: 0.6 },
});
```

## Componentes

| Preciso de | Use |
| --- | --- |
| Caixa, texto | [`View` e `Text`](/conceitos/view-e-text-no-react-native) |
| Algo que se toca | [`Pressable`](/conceitos/pressable-e-o-toque-no-react-native) |
| Campo de escrever | [`TextInput`](/conceitos/textinput-no-react-native) |
| Imagem | [`Image`](/conceitos/image-e-imagebackground-no-react-native) |
| Rolar pouca coisa | [`ScrollView`](/conceitos/scrollview-no-react-native) |
| Rolar muita coisa | [`FlatList`](/conceitos/flatlist-no-react-native) ou [FlashList](/conceitos/flashlist-no-react-native) |
| Lista com títulos | [`SectionList`](/conceitos/sectionlist-no-react-native) |
| Janela por cima | [`Modal`](/conceitos/modal-no-react-native) ou [rota modal](/conceitos/modais-como-rotas-no-react-native) |
| Ligado ou desligado | [`Switch`](/conceitos/switch-e-seletores-no-react-native) |
| Esperando | [`ActivityIndicator`](/conceitos/activityindicator-e-telas-de-espera-no-react-native) |
| Fugir do teclado | [`KeyboardAvoidingView`](/conceitos/keyboardavoidingview-e-o-teclado-no-react-native) |
| Fugir do entalhe | [`useSafeAreaInsets`](/conceitos/area-segura-e-as-bordas-da-tela-no-react-native) |

## Estilo

| Quero | Escreva |
| --- | --- |
| Lado a lado | `flexDirection: 'row'` |
| Ocupar o que sobra | `flex: 1` |
| Centralizar nos dois eixos | `alignItems: 'center', justifyContent: 'center'` |
| Espaço entre filhos | `gap: 12` |
| Texto que encolhe em vez de sair da tela | `flexShrink: 1` |
| Grudar no canto | `position: 'absolute', top: 0, right: 0` |
| Imagem sem deformar | `aspectRatio: 1` |
| Estilo condicional | `[base, ativo && estilos.ativo]` |

O que muda em relação ao CSS está em [Flexbox no celular](/conceitos/flexbox-no-celular-no-react-native).

## Lista

```tsx src/bancas/lista-de-frutas.tsx
import { FlatList, RefreshControl, Text } from 'react-native';

type Fruta = { id: string; nome: string };
type Props = { frutas: Fruta[]; atualizando: boolean; atualizar: () => void; maisUma: () => void };

const desenhar = ({ item }: { item: Fruta }) => <Text>{item.nome}</Text>;

export const ListaDeFrutas = ({ frutas, atualizando, atualizar, maisUma }: Props) => (
  <FlatList
    data={frutas}
    renderItem={desenhar}
    keyExtractor={(fruta) => fruta.id}
    ListEmptyComponent={<Text>Nenhuma fruta hoje</Text>}
    refreshControl={<RefreshControl refreshing={atualizando} onRefresh={atualizar} />}
    onEndReached={maisUma}
    onEndReachedThreshold={0.5}
  />
);
```

Se travar, siga a ordem de [listas que não travam](/conceitos/listas-que-nao-travam-no-react-native).

## Aparelho

| Preciso de | Use |
| --- | --- |
| Saber se é iPhone ou Android | [`Platform.OS`, `Platform.select`](/conceitos/codigo-por-plataforma-no-react-native) |
| Arquivo só de um deles | `tela.ios.tsx`, `tela.android.tsx` |
| Largura da tela | [`useWindowDimensions()`](/conceitos/telas-de-tamanhos-diferentes-no-react-native) |
| Claro ou escuro | [`useColorScheme()`](/conceitos/tema-claro-e-escuro-no-react-native) |
| Abrir um link | `Linking.openURL(url)` |
| Saber que voltou para a frente | `AppState.addEventListener('change', f)` |
| Botão voltar do Android | [`BackHandler`](/conceitos/o-botao-voltar-do-android-no-react-native) |
| Internet | [NetInfo](/conceitos/saber-se-ha-conexao-no-react-native) |

## Onde guardar

| O quê | Onde |
| --- | --- |
| Preferência pequena | [AsyncStorage ou MMKV](/conceitos/asyncstorage-e-mmkv-no-react-native) |
| Token e segredo da pessoa | [SecureStore](/conceitos/dados-sensiveis-com-securestore-no-react-native) |
| Lista, busca, histórico | [SQLite](/conceitos/sqlite-no-expo) |
| Resposta do servidor | [TanStack Query](/conceitos/tanstack-query-no-react-native) |
| Estado da tela | [`useState`](/conceitos/estado-local-e-context-no-react-native) |

## Acessibilidade

| Propriedade | Para |
| --- | --- |
| `accessibilityRole="button"` | O leitor de tela dizer o que é |
| `accessibilityLabel="Mais uva"` | Nome de botão que só tem ícone |
| `accessibilityState={{ disabled }}` | Dizer se está ligado, marcado, desligado |
| `accessibilityLiveRegion="polite"` | No Android, avisar mudança sem tirar o foco |

O assunto completo está em [acessibilidade](/conceitos/acessibilidade-no-react-native).

## Teste de tela

```tsx src/sacola/linha.test.tsx
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Linha } from './linha';

test('soma e para no máximo', async () => {
  const aoMudar = jest.fn();
  await render(<Linha nome="Uva" maximo={2} aoMudar={aoMudar} />);
  await fireEvent.press(screen.getByRole('button', { name: 'Mais Uva' }));
  expect(aoMudar).toHaveBeenCalledWith(2);
  expect(screen.getByRole('button', { name: 'Mais Uva' })).toBeDisabled();
});
```

`getBy` exige que exista. `queryBy` aceita que não exista. `findBy` espera aparecer. Mais em [Jest e React Native Testing Library](/conceitos/jest-e-react-native-testing-library).

## Mensagens que mais aparecem

| Mensagem | Quase sempre é |
| --- | --- |
| `Text strings must be rendered within a <Text> component` | Texto solto na `View`, ou `{quantidade && …}` com zero |
| `VirtualizedLists should never be nested…` | `FlatList` dentro de `ScrollView` no mesmo sentido |
| `Each child in a list should have a unique "key" prop` | Faltou a [chave](/conceitos/chaves-e-identidade-dos-itens-no-react-native) |
| `Cannot find native module` | Biblioteca nativa nova, pacote antigo. Monte de novo |
