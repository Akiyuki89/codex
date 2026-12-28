> [!definicao]
>
> Organizar por **funcionalidade** é dar uma pasta a cada parte do aplicativo que a pessoa reconhece, como favoritas, encomendas e conta. Dentro dela fica **tudo** o que essa parte usa: tela, regra, busca e teste.

> [!analogia] As caixas da mudança
>
> Há dois jeitos de encaixotar uma casa. Por **tipo**: uma caixa com todos os panos, outra com tudo o que é de vidro, outra com tudo o que tem fio. Parece organizado. Na primeira noite você quer fazer um café e abre seis caixas. Por **cômodo** é diferente: a caixa “cozinha” tem a cafeteira, o pano, o copo e o fio. Você abre uma, e o café sai.

```animacao
mudanca-rn
```

## O mesmo projeto, duas vezes

Por tipo, que é como quase todo projeto [começa](/conceitos/estrutura-de-pastas-do-projeto-no-react-native):

```arvore
src
├── components
│   ├── botao-favorita.tsx
│   ├── cartao-de-barraca.tsx
│   └── resumo-da-encomenda.tsx
├── hooks
│   ├── usar-favoritas.ts
│   └── usar-fechamento.ts
├── services
│   ├── barracas.ts
│   └── encomendas.ts
└── utils
    └── regras.ts
```

Para mudar o fechamento da encomenda, você abre quatro pastas. Para saber se `regras.ts` ainda é usado, procura no projeto inteiro.

Por funcionalidade:

```arvore
src
├── app                       # rotas do Expo Router: arquivos finos
├── favoritas
│   ├── index.ts              # a porta
│   ├── dominio
│   ├── aplicacao
│   ├── dados
│   └── tela
├── encomendas
│   ├── index.ts
│   ├── dominio
│   ├── aplicacao
│   ├── dados
│   └── tela
├── ui                        # botão, campo, texto: sem regra
├── comum                     # o que duas ou mais usam
└── montagem.ts               # liga tudo
```

Quem abre a pasta `src` lê **o que o aplicativo faz**, e não de que peças ele é feito. As [camadas](/conceitos/dominio-aplicacao-dados-e-tela-no-react-native) continuam existindo, agora dentro de cada cômodo.

## A porta

Se qualquer arquivo puder importar qualquer outro, a pasta é só enfeite. O `index.ts` diz o que é público:

```ts src/favoritas/index.ts
export { BotaoFavorita } from './tela/botao-favorita';
export { LIMITE as LIMITE_DE_FAVORITAS } from './dominio/favoritas';
```

O resto do aplicativo escreve `import { BotaoFavorita } from '@/favoritas'`. O que não está na porta é assunto interno, e pode mudar sem pedir licença.

> [!nao] `export *` na porta
>
> Publica tudo, sem você perceber. Liste os nomes. A lista curta é o sinal de que a pasta está bem separada.

> [!nao] Uma porta para as portas
>
> Um `src/index.ts` que reexporta todas as funcionalidades faz qualquer importação carregar o aplicativo inteiro. Importe de `@/favoritas`, de `@/encomendas`, uma de cada vez. O custo disso está em [bytecode e carregamento tardio](/conceitos/bytecode-do-hermes-e-carregamento-tardio-no-react-native).

## As rotas ficam finas

O [Expo Router](/conceitos/expo-router) manda que cada arquivo em `src/app` seja uma tela. Ele não manda pôr a tela **ali**:

```tsx src/app/barraca/[id].tsx
import { useLocalSearchParams } from 'expo-router';
import { TelaDaBarraca } from '@/barracas';

export default function Rota() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <TelaDaBarraca id={id} />;
}
```

O arquivo lê o endereço e entrega. Se um dia a navegação mudar, a tela nem fica sabendo.

## Quando duas precisam da mesma coisa

A encomenda quer mostrar se a barraca é favorita. Em ordem de preferência:

1. **Pela porta.** `encomendas` importa de `@/favoritas`. Serve quando a seta vai em um sentido só.
2. **Pela rota.** O arquivo em `src/app` conhece as duas e passa o pedaço de uma para a outra. Serve para juntar na tela.
3. **Descendo para `comum`.** Só quando **duas já usam**. Antes disso, é adivinhação.

> [!nao] As duas se importando
>
> Se `favoritas` importa `encomendas` e `encomendas` importa `favoritas`, elas são **uma** funcionalidade só, ou há uma terceira escondida ali.

> [!sim] Copiar cinco linhas
>
> Duplicar uma função pequena custa menos do que amarrar duas partes que mudam por motivos diferentes.

## Mudar um projeto que já existe

Não mova tudo na sexta-feira. Crie a pasta da **próxima** funcionalidade do jeito novo. Quando mexer em uma antiga, leve-a junto. Os editores ajustam os `import` ao arrastar o arquivo.

> [!atencao] `comum` vira gaveta da bagunça
>
> Toda casa tem uma. A regra que segura: para entrar em `comum`, precisa ter **dois** usuários reais e um nome que não seja `utils`. `comum/resultado.ts` diz o que é. `comum/helpers.ts` diz que ninguém pensou.
