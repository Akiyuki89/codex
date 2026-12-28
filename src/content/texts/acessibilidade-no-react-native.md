> [!definicao]
>
> **Acessibilidade** é o aplicativo servir também a quem não enxerga, enxerga pouco, não ouve ou não consegue tocar com precisão. No celular, o ponto de partida é o **leitor de tela**: o **TalkBack** no Android e o **VoiceOver** no iPhone. Ele **fala** o que está sob o dedo.

> [!analogia] O jogo narrado no rádio
>
> Na televisão, o narrador pode calar: todo mundo vê a bola. No **rádio**, silêncio é buraco. O bom locutor diz **quem** está com a bola, **onde** está e **o que mudou**. Não descreve a cor da grama nem lê a placa de publicidade. O seu aplicativo, para muita gente, é rádio. Você escreve a narração.

```animacao
radio-rn
```

## As três coisas que ele fala

| Parte | Responde | Como se escreve |
| --- | --- | --- |
| Nome | O que é isto? | O texto de dentro, ou `aria-label` |
| Papel | O que faz? | `role="button"`, `heading`, `switch`… |
| Estado | Como está? | `aria-selected`, `aria-checked`, `aria-disabled` |

“**Favoritar banca da Cida**, botão, selecionado.” Três informações, e a pessoa sabe tudo.

## Um botão só com ícone

```tsx src/componentes/botao-favorito.tsx
import { Pressable, Text } from 'react-native';

type Props = { banca: string; favorita: boolean; aoTocar: () => void };

export function BotaoFavorito({ banca, favorita, aoTocar }: Props) {
  return (
    <Pressable
      role="button"
      aria-label={`Favoritar ${banca}`}
      aria-selected={favorita}
      onPress={aoTocar}
      style={{ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}
    >
      <Text aria-hidden>{favorita ? '★' : '☆'}</Text>
    </Pressable>
  );
}
```

- **`aria-label`** dá o nome. Sem ele, o leitor falaria “estrela branca”, ou nada.
- O nome diz a **ação** e o **alvo**. Dez botões chamados “Favoritar” na lista não ajudam ninguém.
- **`aria-hidden`** cala o desenho, que já está explicado.
- **48 por 48** é a área de toque que o Android recomenda. A Apple pede pelo menos 44.

O React Native aceita os nomes da web (`aria-label`, `role`) e os antigos (`accessibilityLabel`, `accessibilityRole`). Fazem o mesmo. Escolha um e siga com ele.

> [!nao] Escrever “botão” no nome
>
> `aria-label="Botão favoritar"` com `role="button"` vira “Botão favoritar, **botão**”. O papel já faz essa parte.

## Uma parada em vez de quatro

Um cartão tem nome, distância, nota e preço. Sem ajuste, são quatro paradas do dedo por banca. Junte:

```tsx src/componentes/cartao-de-banca.tsx
import { Text, View } from 'react-native';

export type Banca = { nome: string; metros: number; nota: number };

export function CartaoDeBanca({ banca }: { banca: Banca }) {
  const nota = banca.nota.toLocaleString('pt-BR');
  return (
    <View accessible aria-label={`${banca.nome}, a ${banca.metros} metros, nota ${nota} de 5`}>
      <Text>{banca.nome}</Text>
      <Text>{`${banca.metros} m`}</Text>
      <Text>{`★ ${nota}`}</Text>
    </View>
  );
}
```

O `accessible` transforma o grupo em uma peça só. E o texto falado pode ser melhor que o escrito: “metros” em vez de “m”.

Cuidado: tudo que está **dentro** deixa de ser alcançado. Se houver um botão ali, ele some para o leitor. Ponha o botão do lado de fora.

## Avisar o que mudou

Quem vê percebe o “Adicionado!” que surge no alto. Quem ouve, não. O React Native tem um jeito em cada sistema:

```tsx src/componentes/aviso.tsx
import { useEffect } from 'react';
import { AccessibilityInfo, Platform, Text } from 'react-native';

export function Aviso({ texto }: { texto: string }) {
  useEffect(() => {
    if (Platform.OS === 'ios' && texto) AccessibilityInfo.announceForAccessibility(texto);
  }, [texto]);

  return (
    <Text role="status" aria-live="polite">
      {texto}
    </Text>
  );
}
```

O `aria-live` funciona no Android: a mudança do texto é falada. No iPhone, a peça anuncia por código. O `polite` espera a frase atual acabar.

## Gesto precisa de outro caminho

Arrastar um item para apagar é invisível para quem usa o leitor. Ofereça a mesma ação pelo menu dele:

```tsx src/componentes/item-da-sacola.tsx
import { Text, View } from 'react-native';

type Props = { nome: string; quantidade: number; aoMudar: (n: number) => void; aoTirar: () => void };

export function ItemDaSacola({ nome, quantidade, aoMudar, aoTirar }: Props) {
  return (
    <View
      accessible
      accessibilityRole="adjustable"
      aria-label={nome}
      aria-valuetext={`${quantidade} na sacola`}
      accessibilityActions={[
        { name: 'increment' },
        { name: 'decrement' },
        { name: 'tirar', label: 'Tirar da sacola' },
      ]}
      onAccessibilityAction={({ nativeEvent }) => {
        if (nativeEvent.actionName === 'increment') aoMudar(quantidade + 1);
        if (nativeEvent.actionName === 'decrement') aoMudar(Math.max(1, quantidade - 1));
        if (nativeEvent.actionName === 'tirar') aoTirar();
      }}
    >
      <Text>{`${quantidade} × ${nome}`}</Text>
    </View>
  );
}
```

Com o papel `adjustable`, a pessoa desliza para cima e para baixo para mudar a quantidade. O `tirar` aparece na lista de ações.

## Testar

Os testes automáticos já procuram as peças pelo papel e pelo nome:

```tsx src/componentes/botao-favorito.test.tsx
import { render, screen } from '@testing-library/react-native';
import { BotaoFavorito } from './botao-favorito';

test('o leitor sabe o que é e como está', async () => {
  await render(<BotaoFavorito banca="Banca da Cida" favorita aoTocar={() => {}} />);
  expect(screen.getByRole('button', { name: 'Favoritar Banca da Cida', selected: true })).toBeOnTheScreen();
});
```

Se o teste não acha o botão pelo nome, o leitor também não acha. Depois, faça à mão:

1. Ligue o TalkBack ou o VoiceOver nas configurações de acessibilidade.
2. Tente comprar um tomate **sem olhar**.
3. Anote onde você se perdeu.

O item 3 vale mais que qualquer ferramenta. Aqui rodamos só os testes automáticos: a fala dos leitores **não foi ouvida** em aparelho.

> [!sim] Papel certo nos títulos
>
> `role="heading"` deixa a pessoa **pular de título em título**, como quem corre o olho na página. Sem ele, só resta ouvir tudo, do começo ao fim.

> [!atencao] Janela por cima
>
> Abriu uma janela sua sobre a tela? O leitor continua passeando pelo que está **atrás**. No iPhone, use `aria-modal`. No Android, esconda o fundo com `importantForAccessibility="no-hide-descendants"`. O `Modal` do próprio sistema já cuida disso.
