> [!definicao]
>
> Um **token de design** é um **nome** para uma decisão visual. Em vez de `#b3261e` espalhado em trinta arquivos, existe `cor.erro`, escrito em um lugar só. Vale para cores, espaços, tamanhos de letra, cantos e tempos de animação.

> [!analogia] A cartela de tintas da casa
>
> O pintor deixou um papel na gaveta: “sala: Areia 12; portas: Branco Neve; rodapé: Cinza 40”. Três anos depois, descascou um pedaço da parede. Quem tem o papel compra **a tinta certa**. Quem não tem leva um pedaço de reboco à loja e volta com um tom **quase** igual. O papel é o arquivo de tokens. E “quase igual” é o que acontece sem ele.

```animacao
cartela-de-tintas-rn
```

## Dois andares

```ts src/tema/tokens.ts
const paleta = {
  verde100: '#e3f1e7',
  verde600: '#2f7d4f',
  vermelho600: '#b3261e',
  tinta900: '#1c2b22',
  tinta600: '#55605a',
  papel: '#f6f4ee',
  branco: '#ffffff',
} as const;

export const cor = {
  fundo: paleta.papel,
  cartao: paleta.branco,
  texto: paleta.tinta900,
  textoFraco: paleta.tinta600,
  acao: paleta.verde600,
  acaoFundo: paleta.verde100,
  erro: paleta.vermelho600,
} as const;

export const espaco = { p: 4, m: 8, g: 16, gg: 24, xg: 40 } as const;
export const canto = { p: 8, m: 12, g: 20, pilula: 999 } as const;

export const letra = {
  titulo: { fontSize: 24, lineHeight: 32, fontWeight: '700' },
  corpo: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  legenda: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
} as const;
```

- **Embaixo, a paleta.** Diz **o que** a cor é: `verde600`. Ela não sai deste arquivo: repare que não há `export`.
- **Em cima, os papéis.** Dizem **para que** a cor serve: `acao`, `erro`. É só isso que as telas veem.

Parece voltas demais até o dia em que a marca muda de verde para laranja. Com os papéis, `acao: paleta.laranja600`, e acabou. Se as telas usassem `verde600`, haveria um `verde600` laranja, ou trinta arquivos para trocar.

## Usar

```tsx aviso.tsx
import { StyleSheet, Text, View } from 'react-native';
import { canto, cor, espaco, letra } from '@/tema/tokens';

export function Aviso({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <View style={estilos.caixa}>
      <Text style={estilos.titulo}>{titulo}</Text>
      <Text style={estilos.texto}>{texto}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  caixa: { backgroundColor: cor.acaoFundo, borderRadius: canto.m, padding: espaco.g, gap: espaco.p },
  titulo: { ...letra.corpo, fontWeight: '700', color: cor.acao },
  texto: { ...letra.corpo, color: cor.texto },
});
```

O TypeScript vira o fiscal: `cor.eror` não compila, e o editor lista o que existe quando você digita `cor.`.

## Por que só cinco espaços

Com liberdade total, um usa 14, outro 15, outro 17. Ninguém vê a diferença sozinha, mas a tela inteira parece **torta**. Com cinco degraus, a dúvida muda de “quantos pontos?” para “**perto** ou **longe**?”.

| Token | Pontos | Quando |
| --- | --- | --- |
| `p` | 4 | Título e legenda do mesmo item |
| `m` | 8 | Ícone e texto |
| `g` | 16 | Dentro de um cartão, borda da tela |
| `gg` | 24 | Entre dois assuntos |
| `xg` | 40 | Entre seções |

Quase todos são múltiplos de 8, e isso ajuda a alinhar. O espaço também **explica**: o que está perto é da mesma família.

## E o tema escuro?

Os papéis continuam, e os valores mudam. Dois objetos com as **mesmas chaves**, um para cada tema, e o [hook do tema](/conceitos/tema-claro-e-escuro-no-react-native) entrega o certo. Quem usou `cor.verde600` não tem como fazer isso. Quem usou `cor.acao` não muda nada nas telas.

> [!sim] Cresça por necessidade
>
> Comece com as cores e os espaços que já existem. Um token novo entra quando a **terceira** tela precisar dele.

> [!nao] Um token por componente
>
> `botaoSecundarioBordaHover` e mais duzentos irmãos. Ninguém decora, e todos voltam a digitar a cor na mão.

> [!nao] Nome pela aparência
>
> `cor.cinzaClaro` no tema escuro é um cinza escuro. Pergunte **para que serve**, e o nome aparece.

> [!atencao] Um arquivo para a web e para o celular
>
> Se o time de design guarda as cores no Figma, elas podem sair de lá em JSON e virar este arquivo **e** o CSS do site, com uma ferramenta como o Style Dictionary. Só compensa quando há mais de um produto. O cuidado: `rem`, sombras e fontes têm formatos diferentes em cada lado.
