> [!definicao]
>
> Um **componente próprio** é uma peça que você inventa juntando outras. As **props** são o que ela aceita de fora: um texto, uma cor, uma função. É [a mesma ideia do React na web](/conceitos/componentes-e-props). Aqui, o foco é desenhar props que continuem boas daqui a um ano.

> [!analogia] O carimbo com data ajustável
>
> O carimbo da secretaria tem o brasão e a frase, que **não mudam nunca**. E tem umas rodinhas para acertar **o dia, o mês e o ano**. Se cada data exigisse um carimbo novo, seriam milhares. Se tudo fosse ajustável, até o brasão, ninguém acertaria um documento igual ao outro. O segredo está em escolher **o que gira**.

```animacao
carimbo-ajustavel-rn
```

## Comece pelo texto

A `View` [não passa a cor da letra](/conceitos/view-e-text-no-react-native) para os filhos. Por isso, o primeiro componente de todo projeto costuma ser este:

```tsx src/components/texto.tsx
import { StyleSheet, Text, type TextProps } from 'react-native';

type Props = TextProps & { tipo?: keyof typeof tipos };

export function Texto({ tipo = 'corpo', style, ...resto }: Props) {
  return <Text style={[estilos.base, tipos[tipo], style]} {...resto} />;
}

const tipos = StyleSheet.create({
  titulo: { fontSize: 24, lineHeight: 32, fontWeight: '700' },
  corpo: { fontSize: 16, lineHeight: 24 },
  legenda: { fontSize: 13, lineHeight: 18, color: '#55605a' },
});

const estilos = StyleSheet.create({ base: { color: '#1c2b22' } });
```

Três decisões cabem em dez linhas:

1. **`TextProps &`**: ele aceita tudo o que o `Text` aceita, como `numberOfLines`, sem você listar.
2. **`tipo`** é uma lista fechada: `titulo`, `corpo` ou `legenda`. O editor completa, e `tipo="titlo"` não compila.
3. **`style` por último** no array: quem usa consegue ajustar um caso, e o último ganha.

## Variante, e não uma coleção de sim e não

Um botão que cresceu sem plano:

```tsx antes.tsx
<Botao verde pequeno contorno perigo desabilitado />
```

O que é um botão `verde` e `perigo` ao mesmo tempo? Com quatro chaves de sim ou não há 16 combinações, e quase todas não fazem sentido. Dê **nome** ao que existe:

```tsx src/components/botao.tsx
import { Pressable, StyleSheet, type PressableProps } from 'react-native';
import { Texto } from './texto';

type Props = Omit<PressableProps, 'children' | 'style'> & {
  texto: string;
  variante?: 'principal' | 'discreto' | 'perigo';
};

export function Botao({ texto, variante = 'principal', disabled, ...resto }: Props) {
  return (
    <Pressable
      role="button"
      disabled={disabled}
      style={({ pressed }) => [estilos.base, fundos[variante], (pressed || disabled) && estilos.apagado]}
      {...resto}
    >
      <Texto style={letras[variante]}>{texto}</Texto>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  base: { minHeight: 48, paddingHorizontal: 20, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  apagado: { opacity: 0.6 },
});

const fundos = StyleSheet.create({
  principal: { backgroundColor: '#2f7d4f' },
  discreto: { backgroundColor: 'transparent' },
  perigo: { backgroundColor: '#b3261e' },
});

const letras = StyleSheet.create({
  principal: { color: 'white', fontWeight: '600' },
  discreto: { color: '#2f7d4f', fontWeight: '600' },
  perigo: { color: 'white', fontWeight: '600' },
});
```

Repare no **`Omit`**: ele tira `children` e `style` do que o botão aceita. Foi de propósito. Um botão que aceita qualquer estilo vira vinte botões diferentes em seis meses. Quem precisar de outra cara pede uma **variante**, e a conversa acontece.

## Dados descem, avisos sobem

```tsx src/components/linha-da-sacola.tsx
import { View } from 'react-native';
import { Botao } from './botao';
import { Texto } from './texto';

type Props = { nome: string; quantidade: number; aoTirar: () => void };

export function LinhaDaSacola({ nome, quantidade, aoTirar }: Props) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Texto style={{ flex: 1 }}>
        {quantidade}× {nome}
      </Texto>
      <Botao texto="Tirar" variante="discreto" accessibilityLabel={`Tirar ${nome}`} onPress={aoTirar} />
    </View>
  );
}
```

A linha **não sabe** o que é “tirar”. Ela avisa. Quem a usa decide se remove na hora, se pergunta antes ou se manda ao servidor. Por isso ela serve na sacola e no histórico.

## Quando criar

> [!sim] O mesmo significado, três vezes
>
> Três cartões de produto são a mesma coisa. Mudou a regra do preço, muda em um lugar.

> [!nao] A mesma aparência, por acaso
>
> O cartão do produto e o do aviso têm hoje a mesma borda. Amanhã, um ganha foto, o outro ganha data, e o componente “genérico” vira um amontoado de condições. Copiar duas vezes é mais barato do que juntar errado.

Um arquivo por componente, com o nome dele. Os que só servem a uma tela moram ao lado dela; os que servem a todas, em `src/components`.

> [!atencao] A ordem do espalhamento manda
>
> Em `<Pressable disabled={…} {...resto}>`, o que vem em `resto` **passa por cima** do que foi escrito antes. É útil para dar um valor padrão que pode ser trocado. Para algo que ninguém deve trocar, escreva **depois** do `{...resto}`.
