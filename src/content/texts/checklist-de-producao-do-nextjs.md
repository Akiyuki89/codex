> [!definicao]
>
> Esta é a **lista de conferência** para antes de publicar. O Next.js já cuida de muita coisa sozinho: divide o código por página, adianta links e desenha antes o que pode. Aqui está o que **depende de você**.

> [!analogia] A lista do piloto
>
> O piloto já decolou três mil vezes e sabe tudo de cor. Mesmo assim, lê a lista em voz alta, item por item. Ela não existe porque ele não sabe. Existe porque **gente cansada esquece**.

```animacao
lista-do-piloto-nextjs
```

## Rode como em produção

```bash
npm run lint
npm run build
npm start
```

Abra o site e use de verdade: entre, compre, erre um campo, volte. Confira a [tabela de rotas](/conceitos/next-build): alguma página que devia ser `○` virou `ƒ`?

## Segurança

| Confira | Onde aprender |
| --- | --- |
| Toda Server Action confere quem é a pessoa e o que ela pode | [Segurança em Server Actions](/conceitos/seguranca-em-server-actions) |
| Toda leitura de dado privado passa pela camada de dados | [Data Access Layer](/conceitos/data-access-layer) |
| Nenhum segredo começa com `NEXT_PUBLIC_` | [Variáveis de ambiente](/conceitos/variaveis-de-ambiente-no-nextjs) |
| `.env` está no `.gitignore` | [Variáveis de ambiente](/conceitos/variaveis-de-ambiente-no-nextjs) |
| Cabeçalhos de segurança configurados | [Content Security Policy](/conceitos/content-security-policy) |
| Login e rotas caras têm limite de tentativas | [Limite de requisições](/conceitos/limite-de-requisicoes-no-nextjs) |

Este comando mostra se um segredo escapou para o navegador. Troque pelo começo de uma chave sua:

```bash
grep -rl "sk_live_" .next/static && echo "VAZOU" || echo "limpo"
```

## Quando dá errado

- **`app/not-found.tsx`**, com um caminho de volta. Veja [página não encontrada](/conceitos/pagina-nao-encontrada-no-nextjs).
- **`app/error.tsx`** e **`app/global-error.tsx`**, com botão de tentar de novo. Veja [erros](/conceitos/erros-no-nextjs).
- **Monitoramento ligado**, para você saber antes do cliente. Veja [instrumentation](/conceitos/instrumentation-no-nextjs).

## Rapidez

- Fotos com [`next/image`](/conceitos/next-image), e só a do topo com `preload`.
- Letras com [`next/font`](/conceitos/next-font).
- Buscas em [paralelo](/conceitos/buscas-em-paralelo), e o que se repete em [cache](/conceitos/use-cache).
- `"use client"` só nas pontas. Um [`next analyze`](/conceitos/analise-dos-pacotes) mostra os exageros.
- Lighthouse em janela anônima, contra o `npm start`.

## Ser encontrado

- Título e descrição **próprios** em cada página, com o [Metadata](/conceitos/metadata-no-nextjs).
- `metadataBase` com o domínio final, e não `localhost`.
- [`sitemap.ts` e `robots.ts`](/conceitos/sitemap-e-robots), com o ambiente de teste **fora** do Google.
- Imagem de compartilhamento: cole o link em uma conversa e olhe.

## Para todo mundo

- Navegue só com o teclado, do começo ao fim de uma compra.
- Todo campo tem rótulo, e toda foto tem `alt`.
- Aumente o zoom para 200% e veja se algo some.

## No servidor

- Versão do Node.js suportada: 20.9 ou mais nova.
- Banco com [limite de conexões](/conceitos/banco-de-dados-no-nextjs) pensado para o número de cópias do servidor.
- Um jeito de **voltar à versão anterior**, já testado uma vez.
- Uma rota de saúde, como `/api/saude`, para a hospedagem saber que o site está de pé.

## Erro comum: testar só o caminho feliz

Tudo funciona quando você, com internet boa e dados certos, segue o caminho previsto. Teste o resto: internet lenta (as DevTools simulam), carrinho vazio, texto enorme no nome, dois cliques no “Pagar”.

> [!atencao] Depois de publicar
>
> Acompanhe a primeira hora: erros no servidor, tempo de resposta, uma compra de verdade. A maioria dos problemas de lançamento aparece cedo, enquanto ainda é barato voltar atrás.
