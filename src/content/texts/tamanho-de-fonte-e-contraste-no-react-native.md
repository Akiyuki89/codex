> [!definicao]
>
> Muita gente aumenta a **letra do aparelho**, e o aplicativo deve acompanhar sem cortar nada. **Contraste** é a diferença de claridade entre o texto e o fundo. Os dois decidem se a pessoa **consegue ler**.

> [!analogia] O cardápio à luz de velas
>
> O restaurante caprichou: papel creme, letra **bege**, fininha, à luz de velas. Bonito. Os clientes tiram a lanterna do celular para ler o preço. O restaurante do lado tem letra grande e preta. Ninguém elogia o cardápio, e todo mundo **pede rápido**. Bom texto é o que não chama atenção para si.

```animacao
cardapio-rn
```

## A letra que a pessoa escolheu

O `Text` já aumenta o `fontSize` pela escolha feita no sistema. No Android 14 em diante, vai até **200%**. A letra pequena chega perto do dobro, e a que já é grande cresce menos.

O defeito não é a letra crescer. É o que está em volta **não** crescer:

```tsx src/componentes/linha-de-produto.tsx
import { Text, useWindowDimensions, View } from 'react-native';

type Props = { nome: string; preco: string };

export function LinhaDeProduto({ nome, preco }: Props) {
  const { fontScale } = useWindowDimensions();
  const letraGrande = fontScale >= 1.5;

  return (
    <View
      testID="linha"
      style={{
        minHeight: 56,
        paddingVertical: 8,
        flexDirection: letraGrande ? 'column' : 'row',
        justifyContent: 'space-between',
        gap: 4,
      }}
    >
      <Text style={{ fontSize: 16, flexShrink: 1 }}>{nome}</Text>
      <Text style={{ fontSize: 16, fontWeight: '700', flexShrink: 0 }}>{preco}</Text>
    </View>
  );
}
```

- **`minHeight`** em vez de `height`: a linha cresce com o texto.
- **`flexShrink: 1`** deixa o nome quebrar em duas linhas em vez de empurrar o preço para fora. O `0` no preço impede que ele quebre: sem isso, na versão web, vimos “R$” em uma linha e “8,99” na outra.
- **`fontScale`** é a escolha da pessoa. Acima de 1,5, nome e preço ficam um embaixo do outro.

## Limitar, com moderação

| Prop | Efeito | Quando |
| --- | --- | --- |
| `allowFontScaling={false}` | Ignora a escolha da pessoa | Quase nunca. Ícone feito com fonte |
| `maxFontSizeMultiplier={1.5}` | Cresce até um teto | Rótulo de aba, título muito grande |
| `adjustsFontSizeToFit` | Encolhe para caber | Um número em destaque |

> [!nao] Desligar para “não quebrar o layout”
>
> Alguém aumentou a letra porque **precisa**. Desligar entrega a tela bonita e ilegível. Conserte a caixa, e não o texto.

## Contraste em números

A norma internacional de acessibilidade, a **WCAG 2.2**, mede de 1, cores iguais, a 21, preto no branco:

| O quê | Mínimo |
| --- | --- |
| Texto comum | 4,5 |
| Texto grande: 18 pontos, ou 14 em negrito | 3 |
| Borda de campo, ícone que informa | 3 |

```ts src/tema/contraste.ts
function luz(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contraste(texto: string, fundo: string): number {
  const [clara, escura] = [luz(texto), luz(fundo)].sort((a, b) => b - a) as [number, number];
  return (clara + 0.05) / (escura + 0.05);
}
```

Passamos algumas cores comuns pela função:

| Texto | Fundo | Contraste | Texto comum? |
| --- | --- | --- | --- |
| Cinza `#999999` | Branco | 2,85 | Não |
| Cinza `#777777` | Branco | 4,48 | Não, por um fio |
| Cinza `#767676` | Branco | 4,54 | Sim |
| Branco | Verde `#4caf50` | 2,78 | Não |
| Branco | Verde `#2e7d32` | 5,13 | Sim |
| Amarelo `#ffb300` | Branco | 1,79 | Nunca |

O botão verde claro com letra branca, que se vê em toda parte, **não passa** nem para texto grande.

## Conferir as cores no teste

O melhor lugar para barrar é onde as cores nascem, nos [tokens](/conceitos/tokens-de-design-no-react-native):

```ts src/tema/cores.ts
export const pares = {
  textoNoFundo: ['#1f2a24', '#ffffff'],
  apoioNoFundo: ['#5b6b62', '#ffffff'],
  botaoPrincipal: ['#ffffff', '#2e7d32'],
  textoNoEscuro: ['#e6efe9', '#111814'],
} as const satisfies Record<string, readonly [string, string]>;
```

```ts src/tema/cores.test.ts
import { pares } from './cores';
import { contraste } from './contraste';

test.each(Object.entries(pares))('%s se lê', (_nome, [texto, fundo]) => {
  expect(contraste(texto, fundo)).toBeGreaterThanOrEqual(4.5);
});
```

Mudou a cor da marca? O teste diz na hora se ainda se lê. Confira os **dois** temas: o cinza que funciona no claro costuma sumir no escuro.

## Cor não basta

“Os itens em vermelho acabaram.” Muita gente não distingue vermelho de verde. Escreva **“Esgotado”**, e use a cor para reforçar. O mesmo vale para o campo com erro: a borda vermelha precisa de uma frase embaixo.

## Ver com os próprios olhos

1. Aumente a letra do aparelho ao máximo e percorra o caminho da compra.
2. Leve o celular para o sol.
3. Ligue os tons de cinza nas configurações de acessibilidade. Ainda dá para entender?

Testamos a troca de linha por coluna e as contas de contraste em teste automatizado. A aparência com letra grande **não foi vista** em aparelho.

> [!sim] Projete com 200% desde o primeiro dia
>
> Deixe um celular de teste sempre com a letra grande. Tela que nasce assim não precisa de conserto. Consertar trinta telas prontas é um projeto inteiro.

> [!atencao] Texto dentro de imagem não cresce
>
> Um cartaz de promoção em foto ignora a escolha da pessoa, fica borrado e não é lido pelo leitor de tela. Ponha a foto sem texto e escreva por cima com `Text`.
