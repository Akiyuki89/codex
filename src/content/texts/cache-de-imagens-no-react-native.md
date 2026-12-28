> [!definicao]
>
> O **cache de imagens** é uma cópia das fotos que já foram baixadas. Na segunda vez, a foto vem do próprio celular: aparece na hora, sem gastar internet.

> [!analogia] O álbum de figurinhas
>
> Você ganha uma figurinha e **cola** no álbum. Quer ver o jogador 10? Abre a página 10, e não vai à banca de novo. A página é achada pelo **número**. Se a editora relança o jogador 10 com outra foto e **o mesmo número**, você nunca saberá: o seu álbum já tem um 10. Só com um 10-B você perceberia que há figurinha nova.

```animacao
album-de-figurinhas-rn
```

O componente `Image`, com tamanho, corte e borrão, está em [Image e ImageBackground](/conceitos/image-e-imagebackground-no-react-native). Aqui está o que acontece por trás.

## Onde ela fica

O `expo-image` usa duas camadas, e o **`cachePolicy`** escolhe quais:

| Valor | Memória | Disco | Para |
| --- | --- | --- | --- |
| `disk`, o padrão | Não | Sim | Quase tudo |
| `memory-disk` | Sim | Sim | Avatar e ícone, vistos a toda hora |
| `memory` | Sim | Não | Some ao fechar o aplicativo |
| `none` | Não | Não | Documento que não pode ficar no aparelho |

O **disco** guarda o arquivo como veio. A **memória** guarda a foto já **aberta**, pronta para desenhar, e pesa muito mais: uma foto de 200 KB, com 2000 × 1500 pontos, ocupa **12 MB** aberta. São 4 bytes por ponto. Por isso a memória não é o padrão.

```tsx foto-do-produto.tsx
import { Image } from 'expo-image';

type Props = { produto: { id: string; nome: string; foto: string; borrao?: string } };

export function FotoDoProduto({ produto }: Props) {
  return (
    <Image
      source={{ uri: produto.foto }}
      alt={produto.nome}
      placeholder={produto.borrao ? { blurhash: produto.borrao } : undefined}
      recyclingKey={produto.id}
      cachePolicy="disk"
      transition={150}
      style={{ width: 96, height: 96, borderRadius: 8 }}
    />
  );
}
```

O **`recyclingKey`** é para as [listas que reciclam linhas](/conceitos/flashlist-no-react-native): quando a linha passa a ser de outro produto, a foto antiga some na hora, em vez de ficar até a nova chegar.

## A foto mudou, e o celular não sabe

A Dona Cida trocou a foto da barraca. O endereço continua `/fotos/7.jpg`. Quem já viu continua com a antiga, porque o nome no álbum é **o endereço**.

> [!sim] Mude o endereço quando a foto mudar
>
> `/fotos/7.jpg?v=3`, ou um nome tirado do conteúdo, como `7-a91f.jpg`. O servidor manda o endereço junto com o produto, e tudo se resolve sozinho.

> [!nao] `clearDiskCache()` a cada abertura
>
> Resolve a foto da Dona Cida e baixa de novo as outras trezentas.

## O caso contrário: o endereço que muda sempre

Fotos privadas vêm com um endereço **assinado**, que vence em minutos: `…/7.jpg?assinatura=abc`. A cada busca, uma assinatura nova. Para o cache, é sempre outra foto, e nada é reaproveitado.

Dê um nome fixo, tirado do que **não** muda:

```ts fonte-assinada.ts
import type { ImageSource } from 'expo-image';

export function fonteAssinada(foto: { id: string; versao: number; url: string }): ImageSource {
  return { uri: foto.url, cacheKey: `foto:${foto.id}:${foto.versao}` };
}
```

A assinatura muda, a etiqueta não. E, se a foto mudar de verdade, a `versao` muda, e a etiqueta também.

## Buscar antes de precisar

A pessoa está na primeira página do catálogo. As fotos da segunda podem ir chegando:

```ts pre-carregar.ts
import { Image } from 'expo-image';

export async function preCarregar(fotos: string[]) {
  const unicas = [...new Set(fotos)].slice(0, 12);
  if (unicas.length === 0) return;
  await Image.prefetch(unicas, { cachePolicy: 'disk' }).catch(() => false);
}
```

O limite de doze é de propósito. Pré-carregar o catálogo inteiro gasta o pacote de dados de quem talvez nem role a tela. E o `catch` está ali porque isto é um **adianto**: se falhar, a tela busca do jeito comum.

## Quanto ele cresce

O sistema pode limpar esse espaço quando o celular enche, e a pessoa pode pedir “limpar cache”. No iPhone, você põe um teto: `Image.configureCache({ maxDiskSize: 200 * 1024 * 1024 })`. O padrão é sem limite.

Um botão “liberar espaço” nas configurações chama `Image.clearDiskCache()`. É gentil, e é raro alguém precisar.

> [!nao] Usar o cache como garantia
>
> Ele é uma sorte, e não uma promessa. Uma foto que **precisa** abrir sem internet, como um ingresso, deve ser salva como [arquivo seu](/conceitos/arquivos-e-compartilhamento-no-react-native).

> [!atencao] O cache não conserta foto grande
>
> Guardar um original de 4 MB para mostrar em 96 pontos ainda obriga o celular a abri-lo inteiro. Peça ao servidor a [foto no tamanho certo](/conceitos/imagens-no-tamanho-certo-no-react-native). O cache faz a segunda vez ser rápida. O tamanho faz a primeira.
