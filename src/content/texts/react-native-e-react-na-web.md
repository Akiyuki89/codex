> [!definicao]
>
> O **React** decide **o que** mostrar. Na web, quem desenha é o `react-dom`, que cria etiquetas HTML. No celular, quem desenha é o **React Native**, que cria peças do sistema. A cabeça é a mesma; as mãos são outras.

> [!analogia] O motorista que troca de carro
>
> Quem dirige um carro pequeno sabe dirigir uma caminhonete: volante, freio e espelhos continuam lá. Mas a ré é mais longa, a tomada fica em outro canto, e a caminhonete não entra na mesma vaga. O React é **saber dirigir**. A web e o celular são os **carros**.

```animacao
motorista-troca-de-carro-rn
```

## A mesma peça, nos dois

```tsx barraca-na-web.tsx
type Props = { nome: string; aberta: boolean; aoAbrir: () => void };

export function Barraca({ nome, aberta, aoAbrir }: Props) {
  return (
    <div className="cartao">
      <p>{nome}</p>
      {aberta && <p>Aberta agora</p>}
      <button onClick={aoAbrir}>Ver produtos</button>
    </div>
  );
}
```

```tsx barraca-no-celular.tsx
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = { nome: string; aberta: boolean; aoAbrir: () => void };

export function Barraca({ nome, aberta, aoAbrir }: Props) {
  return (
    <View style={estilos.cartao}>
      <Text>{nome}</Text>
      {aberta && <Text>Aberta agora</Text>}
      <Pressable role="button" onPress={aoAbrir}>
        <Text>Ver produtos</Text>
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  cartao: { padding: 16, borderRadius: 12, backgroundColor: '#fff' },
});
```

As props, a condição com `&&` e a função que sobe para o pai são idênticas. O que mudou foi o vocabulário.

## O que continua igual

[Componentes](/conceitos/componentes-e-props), [JSX](/conceitos/jsx), [estado](/conceitos/use-state), [efeitos](/conceitos/efeitos-no-react), [contexto](/conceitos/introducao-ao-contexto), [chaves de lista](/conceitos/listas-e-chaves) e [hooks próprios](/conceitos/hooks-personalizados). Bibliotecas que não tocam na tela, como [Zustand](/conceitos/zustand) e [TanStack Query](/conceitos/tanstack-query), também servem nos dois.

## O que muda

| Na web | No celular | Por quê |
| --- | --- | --- |
| `<div>` | `View` | Não há HTML |
| Texto solto em qualquer etiqueta | Sempre dentro de `Text` | Só essa peça sabe desenhar letras |
| `onClick` | `onPress` | O dedo encosta, segura e solta |
| Classe e folha de estilos | Objeto no `style` | [Não existe cascata](/conceitos/stylesheet-no-react-native) |
| `display: block` por padrão | Tudo é [flexbox](/conceitos/flexbox-no-celular-no-react-native), em coluna | Tela em pé |
| `16px`, `1rem`, `50vw` | `16`, sem unidade, ou `'50%'` | [Outra medida](/conceitos/unidades-e-densidade-de-pixels-no-react-native) |
| A página rola sozinha | [`ScrollView`](/conceitos/scrollview-no-react-native) ou [`FlatList`](/conceitos/flatlist-no-react-native) | A tela tem tamanho fixo |
| Endereço na barra | [Pilha de telas](/conceitos/pilha-abas-e-gaveta-no-react-native) | O botão voltar desempilha |
| `localStorage` | [AsyncStorage, SQLite…](/conceitos/asyncstorage-e-mmkv-no-react-native) | Não há navegador |
| `:hover` | Estado de pressionado | O dedo não paira |

> [!nao] Usar uma biblioteca que mexe no DOM
>
> O DOM é a árvore de etiquetas do navegador. No celular, `document` não existe. Um carrossel feito para a web instala sem reclamar e quebra ao abrir. Procure no [diretório oficial](https://reactnative.directory) uma feita para React Native.

## As preocupações novas

Na web, você quase nunca pensa nisto. No celular, toda semana:

- **O aplicativo dorme.** A pessoa atende uma ligação, e ele vai para o segundo plano. Pode ser encerrado sem aviso.
- **A internet some.** No elevador, no ônibus, na feira cheia.
- **É preciso pedir.** Câmera e localização têm [permissão](/conceitos/permissoes-no-react-native), e a resposta pode ser não.
- **Publicar leva dias.** A loja revisa, e cada pessoa atualiza quando quer. Versões antigas suas vão conviver.
- **O teclado cobre metade da tela**, e há [recortes nas bordas](/conceitos/area-segura-e-as-bordas-da-tela-no-react-native).

E uma preocupação some: não existe **CORS** (a trava do navegador contra pedidos a outros sites), porque não há navegador.

> [!sim] Compartilhe a lógica
>
> Cálculos, validações e conversa com o servidor cabem em arquivos sem nada de tela, e servem ao site e ao aplicativo.

> [!nao] Forçar a mesma tela nos dois
>
> Dá para rodar React Native no navegador, com o `react-native-web`. Mas uma tela larga com mouse pede outro desenho. Repita o componente quando o uso for diferente.

> [!atencao] O erro da primeira semana
>
> Escrever texto direto dentro de uma `View`. Na web funciona; aqui, a tela vermelha diz `Text strings must be rendered within a <Text> component`. Um espaço ou um `0` solto, vindo de `{itens.length && …}`, causa o mesmo erro. Compare: `{itens.length > 0 && …}`.
