> [!definicao]
>
> Uma **biblioteca de componentes** é a pasta de peças que **todo o time** usa: botão, texto, campo, cartão. Ela guarda decisões já tomadas, como o tamanho do toque e a cor do erro, para ninguém precisar decidir de novo em cada tela.

> [!analogia] O uniforme do time
>
> Sem uniforme, cada jogador vem com uma camisa parecida: uma verde-clara, outra verde-escura, uma sem número. De longe, ninguém sabe quem é de que time. O uniforme resolve isso **uma vez**. Tem regra de tamanho, tem quem cuide, e se alguém entra em campo com outra camisa, **o juiz para o jogo**.

```animacao
uniforme-do-time-rn
```

## Descobrir antes de criar

Não comece desenhando o conjunto ideal. Procure o que já existe:

```bash
grep -rhoE "backgroundColor: '#[0-9a-fA-F]{6}'" src | sort | uniq -c | sort -rn
```

A lista costuma assustar: cinco verdes quase iguais, três alturas de botão. É dela que sai a primeira versão. Um bom começo tem **sete peças**:

```arvore
src/ui/
├── tokens.ts  # cores, espaços e tamanhos de letra
├── texto.tsx
├── botao.tsx
├── campo.tsx
├── cartao.tsx
├── tela.tsx  # borda segura e fundo
├── espera.tsx  # rodinha, esqueleto e erro
├── selo.tsx
├── index.ts  # a porta da frente
└── galeria.tsx  # a vitrine
```

O `index.ts` diz o que é público. O resto do aplicativo importa só dele:

```ts src/ui/index.ts
export { Texto } from './texto';
export { Botao } from './botao';
export { Campo } from './campo';
```

## A peça usa tokens

Nenhum número solto. As medidas vêm dos [tokens de design](/conceitos/tokens-de-design-no-react-native), os nomes que o time deu às cores e aos espaços:

```tsx selo.tsx
import { StyleSheet, Text, View } from 'react-native';

const tokens = {
  cor: { ok: '#2f7d4f', okFundo: '#e3f1e7', alerta: '#8a4b00', alertaFundo: '#fdebd3' },
  espaco: { p: 4, m: 8 },
  raio: 999,
} as const;

type Props = { texto: string; tom?: 'ok' | 'alerta' };

export function Selo({ texto, tom = 'ok' }: Props) {
  return (
    <View style={[estilos.selo, { backgroundColor: tokens.cor[`${tom}Fundo`] }]}>
      <Text style={{ color: tokens.cor[tom], fontSize: 13, fontWeight: '600' }}>{texto}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  selo: {
    alignSelf: 'flex-start',
    borderRadius: tokens.raio,
    paddingVertical: tokens.espaco.p,
    paddingHorizontal: tokens.espaco.m,
  },
});
```

## A vitrine

Uma tela que mostra cada peça em **todos os estados**. Ela existe só durante o desenvolvimento:

```tsx src/app/galeria.tsx
import { Redirect } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Selo } from '../../selo';

function Vitrine({ nome, children }: { nome: string; children: ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <Text>{nome}</Text>
      {children}
    </View>
  );
}

export default function Galeria() {
  if (!__DEV__) return <Redirect href="/" />;

  return (
    <ScrollView contentContainerStyle={{ gap: 24, padding: 16 }}>
      <Vitrine nome="Selo">
        <Selo texto="Aberta" />
        <Selo texto="Fecha em 10 min" tom="alerta" />
        <Selo texto="Um texto bem comprido, que obriga o selo a quebrar em mais de uma linha" />
      </Vitrine>
    </ScrollView>
  );
}
```

O terceiro selo é o mais importante: **o caso feio**. Texto comprido, lista vazia, letra grande do sistema, tema escuro. É ali que a peça quebra, e é melhor quebrar na vitrine. O [Storybook](https://storybook.js.org) faz o mesmo com mais recursos, quando a tela ficar pequena. A galeria também alimenta os [testes visuais](/conceitos/testes-visuais-no-react-native).

## O juiz

Regra que depende de memória não dura. Peça ao **ESLint** (o programa que confere o código) para avisar quem usar a peça crua:

```js eslint.config.js
const { defineConfig } = require('eslint/config');
const expo = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expo,
  {
    files: ['src/**/*.tsx'],
    ignores: ['src/ui/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react-native',
              importNames: ['Text', 'Button', 'TextInput'],
              message: 'Use as peças de @/ui: Texto, Botao e Campo.',
            },
          ],
        },
      ],
    },
  },
]);
```

Uma tela que importe `Text` direto recebe:

```text Saída do npx expo lint (trecho)
  1:10  error  'Text' import from 'react-native' is restricted. Use as peças de @/ui: Texto, Botao e Campo  no-restricted-imports
```

Dentro de `src/ui`, a regra não vale: alguém precisa usar a peça crua.

## Regras de convivência

- **Entra** o que já foi usado em três telas, e não o que “um dia” vai servir.
- **Todo pedido novo** é uma variante com nome, discutida, e não uma prop `style` aberta.
- **Quem muda** confere a galeria inteira, no Android e no iPhone.
- **Sair também conta**: peça que ninguém usa é apagada.

> [!sim] Embrulhe bibliotecas de fora
>
> Se o calendário é de terceiros, exponha o **seu** `Calendario`. No dia de trocar, muda um arquivo, e não quarenta telas.

> [!nao] Separar em um pacote no primeiro mês
>
> Publicar, dar número de versão e atualizar custa caro com um aplicativo só. A pasta basta. O pacote faz sentido quando houver dois, em um [monorepo](/conceitos/monorepo-com-expo).

> [!atencao] Pegar uma pronta?
>
> Bibliotecas como Tamagui, gluestack e React Native Paper trazem dezenas de peças. Poupam meses, desde que você aceite a cara e o ritmo delas. Uma conta honesta: liste as dez peças de que precisa, monte as três mais difíceis com a biblioteca e veja quanto precisou brigar com o estilo.
