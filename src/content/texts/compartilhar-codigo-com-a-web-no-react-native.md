> [!definicao]
>
> Compartilhar código com a web é usar as **mesmas partes** no aplicativo e no site. Há dois níveis: dividir só o que **não aparece** (regras, tipos, busca de dados) ou dividir também as **telas**, com o **React Native Web**, que transforma `View` e `Text` em HTML.

> [!analogia] A mesma novela, no rádio e na TV
>
> A **história** é a mesma: os personagens, os segredos, o fim. No rádio, alguém descreve a sala e a porta range. Na TV, a sala aparece. Seria bobo escrever duas histórias. Seria pior ler o roteiro do rádio com a câmera ligada: “ela entra, vestida de azul”, e todos estão vendo. Divida a história. **A encenação** é de cada meio.

```animacao
novela-rn
```

## O que dividir

| Parte | Dividir? | Por quê |
| --- | --- | --- |
| Tipos e validação | Sempre | É o contrato com o servidor |
| Regras e contas | Sempre | É TypeScript puro |
| Busca e cache de dados | Quase sempre | `fetch` e TanStack Query rodam nos dois |
| Botões, campos, cores | Depende | Bom se o visual é o mesmo |
| Telas inteiras | Com cuidado | Mouse, teclado e tela larga pedem outro desenho |
| Navegação | Pouco | No site há aba, histórico e botão voltar do navegador |

As três primeiras linhas já são metade do valor, e não pedem React Native Web. Basta um [pacote no monorepo](/conceitos/monorepo-com-expo), usado pelo aplicativo e por um site em Next.js.

## Um projeto, os dois lados

O projeto Expo já sabe gerar o site:

```bash
npx expo start --web
npx expo export --platform web
```

Cada componente vira HTML. Mas **qual** HTML depende de você:

```tsx src/ui/titulos.tsx
import { Link } from 'expo-router';
import { Text, View } from 'react-native';

export function ListaDaBarraca() {
  return (
    <View role="main">
      <Text role="heading" aria-level={1}>Banca da Zuleide</Text>
      <Text>Aberta até 13h</Text>
      <View role="list">
        <Text role="listitem">Uva</Text>
      </View>
      <Link href="/sacola">Ver a sacola</Link>
    </View>
  );
}
```

Exportamos uma tela assim e abrimos o arquivo gerado:

| Escrevemos | Saiu |
| --- | --- |
| `role="main"` | `<main>` |
| `role="heading"` com `aria-level={1}` | `<h1>` |
| `role="listitem"` | `<li>` |
| `Link` com `href` | `<a href="…">` |
| `Text` sem papel | `<div>` |

A última linha é a armadilha. Uma tela sem papéis vira uma pilha de `<div>`, sem título para o leitor de tela nem para o buscador. No celular, os mesmos papéis alimentam a [acessibilidade](/conceitos/acessibilidade-no-react-native). Um cuidado, dois ganhos.

## A peça que muda

Compartilhar uma barraca abre a folha do sistema no celular. No site, o navegador pode ter algo parecido, ou não ter. Dois arquivos, o mesmo contrato:

```ts src/compartilhar/compartilhar.ts
import { Share } from 'react-native';

export type Resposta = 'enviado' | 'copiado' | 'desistiu';

export async function compartilhar(texto: string, url: string): Promise<Resposta> {
  const { action } = await Share.share({ message: `${texto}\n${url}` });
  return action === Share.dismissedAction ? 'desistiu' : 'enviado';
}
```

```ts src/compartilhar/compartilhar.web.ts
import type { Resposta } from './compartilhar';

export async function compartilhar(texto: string, url: string): Promise<Resposta> {
  if (!navigator.share) {
    await navigator.clipboard.writeText(`${texto}\n${url}`);
    return 'copiado';
  }
  try {
    await navigator.share({ text: texto, url });
    return 'enviado';
  } catch {
    return 'desistiu';
  }
}
```

A tela importa `./compartilhar` e não pergunta onde está. As regras desses sufixos estão em [código por plataforma](/conceitos/codigo-por-plataforma-no-react-native).

> [!nao] `if (Platform.OS === 'web')` por toda a tela
>
> Duas ou três perguntas, tudo bem. Se metade do arquivo é condição, são duas telas fingindo ser uma. Separe, e divida só o hook.

## O que não atravessa

- **Biblioteca nativa** sem versão web. No [React Native Directory](https://reactnative.directory) há um filtro para isso.
- **Segredos no aparelho.** O navegador não tem o cofre do celular. No site, o login fica em *cookie*, controlado pelo servidor.
- **Tamanho.** O site feito assim carrega o React Native Web junto. Para uma página de notícia, que precisa abrir rápido em qualquer celular, um site comum é melhor.

## Como decidir

> [!sim] Um painel, uma ferramenta interna, a área de quem já entrou
>
> O mesmo projeto, com ajustes para tela larga.

> [!sim] Página de venda, blog, resultado de busca
>
> Um site à parte, dividindo regras e tipos.

> [!atencao] Teste com teclado e tela larga
>
> O site pode “funcionar” e ser ruim: linhas de texto com um metro de largura, botão sem foco visível, nada que responda ao Tab. Limite a largura do conteúdo com `maxWidth` e percorra a tela inteira **sem o mouse** antes de publicar.
