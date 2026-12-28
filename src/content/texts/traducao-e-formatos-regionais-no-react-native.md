> [!definicao]
>
> **Traduzir** é trocar as frases. **Regionalizar** é também trocar o jeito de escrever datas, números, moedas e plurais, e até o lado em que a tela começa. O aplicativo descobre a preferência no **aparelho**.

> [!analogia] O filme dublado
>
> Na boa dublagem, ninguém traduz ao pé da letra. A **piada** vira outra piada. O preço em dólar continua em dólar, mas a data segue o costume daqui. O dublador precisa saber **a cena**: “right” é “certo” ou “direita”? Quem recebe só a palavra solta, sem a cena, erra. O texto do seu botão também tem uma cena.

```animacao
dublagem-rn
```

## Saber a preferência

```ts src/idioma/idioma-do-aparelho.ts
import { getLocales } from 'expo-localization';

export const IDIOMAS = ['pt', 'en', 'es'] as const;
export type Idioma = (typeof IDIOMAS)[number];

export function escolherIdioma(
  preferidos: readonly { languageCode: string | null }[] = getLocales(),
): Idioma {
  for (const { languageCode } of preferidos) {
    const achado = IDIOMAS.find((idioma) => idioma === languageCode);
    if (achado) return achado;
  }
  return 'pt';
}
```

A pessoa pode ter **vários** idiomas, em ordem. Quem fala catalão e, em segundo lugar, espanhol, prefere espanhol a português. Por isso a função percorre a lista.

Android e iPhone deixam escolher o idioma **só daquele aplicativo**, nas configurações. Para aparecer lá, declare quais você tem:

```json app.json (trecho)
{
  "expo": {
    "plugins": [
      ["expo-localization", { "supportedLocales": { "ios": ["pt", "en", "es"], "android": ["pt", "en", "es"] } }]
    ]
  }
}
```

## As frases

```ts src/idioma/textos.ts
export const textos = {
  pt: {
    translation: {
      sacola: {
        titulo: 'Sua sacola',
        itens_zero: 'Nenhum produto',
        itens_one: '{{count}} produto',
        itens_other: '{{count}} produtos',
      },
    },
  },
  en: {
    translation: {
      sacola: {
        titulo: 'Your bag',
        itens_zero: 'No products',
        itens_one: '{{count}} product',
        itens_other: '{{count}} products',
      },
    },
  },
} as const;
```

```ts src/idioma/i18n.ts
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';
import { escolherIdioma } from './idioma-do-aparelho';
import { textos } from './textos';

export const i18n = createInstance();

i18n.use(initReactI18next).init({
  resources: textos,
  lng: escolherIdioma(),
  fallbackLng: 'pt',
  interpolation: { escapeValue: false },
});
```

```tsx src/telas/sacola.tsx
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';

export function Sacola({ quantidade }: { quantidade: number }) {
  const { t } = useTranslation();
  return (
    <View>
      <Text role="heading">{t('sacola.titulo')}</Text>
      <Text>{t('sacola.itens', { count: quantidade })}</Text>
    </View>
  );
}
```

O `escapeValue: false` desliga uma proteção que só faz sentido em HTML. O `fallbackLng` mostra o português quando falta uma frase.

## O plural que só erra no celular

Português, inglês e espanhol se resolvem, no dia a dia, com duas formas. Outras línguas não. O polonês diz “2 produkty” e “5 produktów”. Quem sabe essas regras é o `Intl.PluralRules`, e a página do Hermes sobre o `Intl` **não o lista**. Ela lista datas, números e comparação de textos.

O que o i18next faz sem ele? Tiramos essa parte do Node e pedimos as mesmas frases:

| Quantidade | Polonês, com a regra | Polonês, sem a regra |
| --- | --- | --- |
| 1 | 1 produkt | 1 produkt |
| 2 | 2 produkty | **2 produktu** |
| 5 | 5 produktów | **5 produktu** |

Ele cai em uma regra de duas formas: “um” e “o resto”. **Nenhum aviso aparece.** E o teste comum passa, porque o Jest roda no Node, que tem a regra. É o tipo de defeito que só a pessoa vê.

Se o seu aplicativo tiver uma língua assim, complete o motor **antes** de iniciar o i18next:

```ts src/idioma/completar-plurais.ts
import '@formatjs/intl-pluralrules/polyfill.js';
import '@formatjs/intl-pluralrules/locale-data/pl.js';
import '@formatjs/intl-pluralrules/locale-data/pt.js';
```

O pacote só age se a peça faltar. Importe um arquivo por língua que você oferece.

O **zero** também surpreende. Pela regra, o português do Brasil o trata como singular: “0 produto”. Sem a regra, sai “0 produtos”. A chave `itens_zero` tira a dúvida e ainda fica melhor: “Nenhum produto”.

## Data, número e moeda

Isso não se traduz à mão. O motor sabe:

```ts src/idioma/formatos.ts
export function formatos(idioma: string) {
  const moeda = new Intl.NumberFormat(idioma, { style: 'currency', currency: 'BRL' });
  const data = new Intl.DateTimeFormat(idioma, { timeZone: 'America/Sao_Paulo' });
  return {
    preco: (centavos: number) => moeda.format(centavos / 100),
    dia: (quando: Date) => data.format(quando),
  };
}
```

| | `pt-BR` | `en-US` | `de-DE` |
| --- | --- | --- | --- |
| R$ 1.234,50 | R$ 1.234,50 | R$1,234.50 | 1.234,50 R$ |
| 4 de março de 2026 | 04/03/2026 | 3/4/2026 | 4.3.2026 |

A **moeda** continua sendo o real. O idioma muda a **escrita** do preço, e não o preço. Trocar “R$” por “$” porque a pessoa lê em inglês é cobrar errado.

E veja a data americana: 3/4 é 4 de março. Em texto importante, escreva o mês por extenso.

No iPhone, o Hermes não aceita todas as opções do `Intl.NumberFormat`. A notação compacta, “1,2 mil”, está entre as que faltam. Teste nos dois.

## Espaço e direção

- O alemão costuma ocupar mais espaço que o português. Botão com largura fixa corta. É o mesmo cuidado da [letra grande](/conceitos/tamanho-de-fonte-e-contraste-no-react-native).
- Árabe e hebraico começam na **direita**. Use `marginStart` e `paddingEnd` em vez de esquerda e direita, e a tela vira sozinha.
- Não monte frase aos pedaços. `'Você tem ' + n + ' itens'` impõe a ordem do português. Uma chave por frase inteira.

## Nada de texto esquecido

```ts src/idioma/textos.test.ts
import { textos } from './textos';

function chaves(objeto: object, antes = ''): string[] {
  return Object.entries(objeto).flatMap(([nome, valor]) =>
    typeof valor === 'object' ? chaves(valor, `${antes}${nome}.`) : [`${antes}${nome}`],
  );
}

test('os idiomas têm as mesmas frases', () => {
  expect(chaves(textos.en)).toEqual(chaves(textos.pt));
});
```

O teste acusa a frase que alguém pôs em uma língua e esqueceu na outra. Ele serve enquanto as línguas tiverem as mesmas formas de plural. Com polonês, compare sem os finais `_one`, `_few` e `_many`.

> [!sim] Mande a cena ao tradutor
>
> Junto da chave, escreva onde a frase aparece e quanto espaço ela tem: “botão da sacola, até 14 letras”. Uma imagem da tela resolve metade das dúvidas.

> [!atencao] As lojas também falam a língua
>
> Nome, descrição, imagens da loja e notificações vindas do servidor são texto. Um aplicativo traduzido com aviso em português no meio parece abandonado. O servidor precisa saber o idioma da pessoa para escrever a notificação certa.
