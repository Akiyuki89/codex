> [!definicao]
>
> Fazer um aplicativo para **telas de tamanhos diferentes** é escrever um layout que se arruma conforme **o espaço que recebeu**: 320 pontos em um celular pequeno, 440 em um grande, 700 em um dobrável aberto.

> [!analogia] A mesa que estica
>
> No almoço de domingo, a mesa é pequena, com todo mundo apertado de um lado. No Natal, puxa-se a **aba** do meio e cabem doze. Ninguém troca as cadeiras por cadeiras gigantes: põem **mais lugares**. Uma tela maior pede isso: mais colunas, mais respiro, e não botões do tamanho de um prato.

```animacao
mesa-que-estica-rn
```

## Três degraus

1. **Deixe o flexbox trabalhar.** `flex: 1`, `flexWrap` e `gap` já resolvem a diferença entre os celulares. A maioria das telas para aqui.
2. **Ponha limites.** `maxWidth` impede o texto de atravessar o tablet.
3. **Meça e decida.** Só quando o **arranjo** muda: uma coluna vira duas.

O segundo degrau cabe em um componente:

```tsx coluna-de-leitura.tsx
import type { ReactNode } from 'react';
import { View } from 'react-native';

export function ColunaDeLeitura({ children }: { children: ReactNode }) {
  return <View style={{ width: '100%', maxWidth: 600, alignSelf: 'center' }}>{children}</View>;
}
```

Em um celular, `maxWidth` não faz nada. No tablet, a coluna para em 600 pontos e fica no meio.

## Medir e decidir

```tsx vitrine.tsx
import { FlatList, Text, useWindowDimensions, View } from 'react-native';

export function colunasPara(largura: number, minimo = 170) {
  return Math.max(1, Math.floor(largura / minimo));
}

export function Vitrine({ produtos }: { produtos: string[] }) {
  const { width } = useWindowDimensions();
  const colunas = colunasPara(width);

  return (
    <FlatList
      key={colunas}
      data={produtos}
      numColumns={colunas}
      keyExtractor={(produto) => produto}
      renderItem={({ item }) => (
        <View style={{ flex: 1 / colunas, padding: 8 }}>
          <Text>{item}</Text>
        </View>
      )}
    />
  );
}
```

| Largura | Aparelho | Colunas |
| --- | --- | --- |
| 320 | Celular pequeno | 1 |
| 390 | Celular comum | 2 |
| 700 | Dobrável aberto | 4 |
| 1.024 | Tablet deitado | 6 |

Repare que a função não pergunta “é um tablet?”. Ela pergunta **quanto cabe**, com pelo menos 170 pontos por cartão. No dia em que sair um aparelho novo, a conta continua certa.

O **`key={colunas}`** é obrigatório: a [FlatList](/conceitos/flatlist-no-react-native) não troca o número de colunas com ela montada. Mudar a chave faz nascer outra lista.

> [!nao] Dimensions.get fora do componente
>
> `const { width } = Dimensions.get('window')` no topo do arquivo é lido **uma vez**, quando o aplicativo abre. A pessoa gira o celular, abre o dobrável ou divide a tela, e o número continua o antigo. O `useWindowDimensions` renderiza de novo sozinho.

## O espaço da peça, e não o da janela

Às vezes, o que importa é a caixa onde a peça está. No tablet, o mesmo cartão pode estar em uma coluna estreita. O **`onLayout`** conta o tamanho que ela recebeu:

```tsx cartao-que-se-mede.tsx
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';

export function CartaoQueSeMede({ foto, texto }: { foto: ReactNode; texto: ReactNode }) {
  const [largura, setLargura] = useState(0);

  return (
    <View
      testID="cartao"
      onLayout={(evento) => setLargura(evento.nativeEvent.layout.width)}
      style={{ flexDirection: largura > 320 ? 'row' : 'column', gap: 12 }}
    >
      {foto}
      {texto}
    </View>
  );
}
```

O primeiro desenho acontece com `largura` zero, e logo depois vem o certo. Escolha um valor inicial que não dê um salto feio.

## O teste dos extremos

Antes de dar uma tela por pronta:

- [ ] O celular mais estreito, com **320** pontos.
- [ ] A **letra no máximo**, nas configurações do sistema.
- [ ] O nome mais comprido que o banco de dados aceita.
- [ ] O celular deitado e o teclado aberto.
- [ ] Um tablet, ou a tela dividida ao meio.

> [!sim] Comece pelo estreito
>
> Se cabe em 320 com letra grande, os outros são só mais espaço.

> [!nao] Um arquivo por aparelho
>
> `TelaPequena.tsx` e `TelaGrande.tsx` começam iguais e, em dois meses, cada um tem um defeito que o outro não tem.

> [!atencao] A janela não é a tela
>
> Com o aplicativo dividindo o espaço com outro, `useWindowDimensions` dá o tamanho da **sua janela**, que é o que interessa. `Dimensions.get('screen')` dá o do aparelho inteiro e leva você a desenhar para um espaço que não tem. No iPhone, desde o iOS 27, a janela também pode mudar de tamanho.
