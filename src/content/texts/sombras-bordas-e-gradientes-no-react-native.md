> [!definicao]
>
> **Sombras** dizem o que está mais perto. **Bordas** separam. **Gradientes** passam de uma cor a outra. São acabamento, e servem para uma coisa só: a pessoa entender **o que é uma peça** e o que está por cima do quê.

> [!analogia] Recortes de papel sobrepostos
>
> Em um cartão feito de recortes, você sabe qual papel está por cima sem ninguém dizer: ele faz uma **sombra** no de baixo. Quanto mais alto, maior e mais fraca ela fica. Se todos os recortes tivessem a mesma sombra forte, o olho não saberia para onde ir. Profundidade é como volume de voz: serve para destacar **alguém**.

```animacao
recortes-de-papel-rn
```

## Sombra

```tsx cartao-com-sombra.tsx
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

export function CartaoComSombra({ children }: { children: ReactNode }) {
  return <View style={estilos.cartao}>{children}</View>;
}

const estilos = StyleSheet.create({
  cartao: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.12)',
  },
});
```

Os números são, na ordem: quanto vai para o **lado**, quanto **desce**, e o tamanho do **borrado**. Depois, a cor. É o mesmo texto do CSS. Aqui, os `px` são aceitos, porque o valor inteiro é um texto.

Você vai encontrar este jeito antigo em muito código:

| Antigo | Onde funciona |
| --- | --- |
| `shadowColor`, `shadowOffset`, `shadowOpacity`, `shadowRadius` | Só no iPhone, exceto a cor |
| `elevation` | Só no Android, sem controle da forma |

O `boxShadow` faz o trabalho dos dois. Ele precisa do Android 9 ou mais novo; a sombra **para dentro**, com `inset`, do 10.

### Poucas alturas

| Altura | Para | Exemplo |
| --- | --- | --- |
| Nenhuma | O que está no papel | Texto, lista |
| Baixa | O que se toca | `0 1px 3px rgba(0, 0, 0, 0.12)` |
| Média | O que flutua | `0 4px 12px rgba(0, 0, 0, 0.16)` |
| Alta | O que está por cima de tudo | `0 12px 32px rgba(0, 0, 0, 0.24)` |

## Bordas

```tsx etiqueta-de-oferta.tsx
import { StyleSheet, Text, View } from 'react-native';

export function EtiquetaDeOferta({ texto }: { texto: string }) {
  return (
    <View style={estilos.fora}>
      <View style={estilos.dentro}>
        <Text>{texto}</Text>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  fora: { borderRadius: 20, borderCurve: 'continuous', padding: 8, backgroundColor: '#e3f1e7' },
  dentro: { borderRadius: 12, borderCurve: 'continuous', padding: 12, borderWidth: 1, borderColor: '#2f7d4f' },
});
```

**A conta dos cantos.** Duas caixas arredondadas, uma dentro da outra, só ficam bonitas quando o raio de dentro é o de fora **menos o recheio**: 20 − 8 = 12. Com 20 nas duas, o canto fica com uma barriga estranha.

O **`borderCurve: 'continuous'`** dá, no iPhone, o canto suave dos ícones da Apple. No Android, é ignorado.

Para um círculo, `borderRadius` é a metade do lado. Para uma pílula, use um número grande, como 999.

## Gradiente

```tsx capa-com-letra.tsx
import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

export function CapaComLetra({ foto, nome }: { foto: string; nome: string }) {
  return (
    <View style={estilos.capa}>
      <Image source={foto} style={StyleSheet.absoluteFill} contentFit="cover" />
      <View style={estilos.veu} />
      <Text style={estilos.nome}>{nome}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  capa: { height: 200, borderRadius: 16, overflow: 'hidden', justifyContent: 'flex-end' },
  veu: {
    ...StyleSheet.absoluteFill,
    backgroundImage: 'linear-gradient(to bottom, rgba(0, 0, 0, 0) 40%, rgba(0, 0, 0, 0.7))',
  },
  nome: { color: 'white', fontSize: 24, fontWeight: '700', padding: 16 },
});
```

É o uso mais útil que um gradiente tem. A letra branca some em uma foto clara. O **véu**, transparente em cima e escuro embaixo, garante a leitura sem esconder a imagem.

O pacote `expo-linear-gradient`, que aparece em muitos projetos, continua funcionando. Para um gradiente parado, o `backgroundImage` já basta.

> [!sim] No tema escuro, troque a sombra por luz
>
> Sombra preta sobre fundo quase preto não aparece. Use um fundo um pouco **mais claro** no cartão, ou uma borda fina. O tema [já tem a cor](/conceitos/tema-claro-e-escuro-no-react-native).

> [!nao] Uma sombra em cada linha da lista
>
> Sombras borradas custam para desenhar. Em uma lista longa, no celular barato, a rolagem engasga. Uma divisória fina faz o mesmo serviço.

> [!atencao] A sombra foi cortada
>
> O `overflow: 'hidden'` de um **pai** corta a sombra que sai para fora dele, e uma `ScrollView` corta nas bordas dela. Dê um recheio ao pai do tamanho do borrado. E uma sombra sem `backgroundColor` na peça fica com o miolo aparente: pinte o fundo.
