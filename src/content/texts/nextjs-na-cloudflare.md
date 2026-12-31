> [!definicao]
>
> O **Next.js** é um framework de React que também roda **no servidor**. Para rodar na Cloudflare, ele precisa de um tradutor. Em dezembro de 2026, a Cloudflare recomenda o **vinext**: um plugin do Vite que **refaz as funções do Next.js** para o Workers. Suas pastas `app/`, `pages/` e `public/` ficam como estão.

> [!analogia] A peça em outro palco
>
> O texto da peça é o mesmo, e os atores também. Muda **a equipe do teatro**: quem acende a luz, quem abre a cortina, quem troca o cenário. Antes da estreia, o diretor percorre o roteiro e confere se o palco novo tem tudo o que a peça pede. Falta um alçapão? Melhor saber **antes** de vender ingresso.

```animacao
peca-em-outro-palco-cloudflare
```

## Os três nomes que você vai encontrar

| Nome | O que é | Quando usar, em dezembro de 2026 |
| --- | --- | --- |
| **vinext** | Refaz o Next.js sobre o Vite | Projeto novo ou mudança. **Beta** |
| **OpenNext** | Adapta o resultado do `next build` | Quem já usa e está bem |
| **next-on-pages** | O jeito antigo, para o Pages | Não comece por ele |

## Um app pequeno

```tsx app/page.jsx
import Link from "next/link";

export default function Inicio() {
  return <h1>Loja <Link href="/produtos/7">ver a caneca</Link></h1>;
}
```

```tsx app/produtos/[id]/page.jsx
const nomes = { 7: "Caneca azul" };

export default async function Produto({ params }) {
  const { id } = await params;
  return <h1>{nomes[id] ?? "Produto não encontrado"}</h1>;
}
```

```js app/api/hora/route.js
export function GET() {
  return Response.json({ rodando_em: navigator.userAgent });
}
```

## Primeiro, conferir

```text npx vinext check
Imports: 1/1 fully supported
  ✓  next/link (1 file)
Config: 1/1 options supported
  ✓  next.config — no config file found (defaults are fine)
Project structure:
  ✓  App Router (app/)
  ✓  2 page(s)
  ✓  1 layout(s)
  ✓  1 route handler(s)
----------------------------------------
Overall: 100% compatible (6 supported, 0 partial, 0 issues)
```

Um app de verdade costuma ter linhas com aviso. Cada aviso é **uma decisão**: trocar a biblioteca, mudar aquele trecho ou esperar.

## Depois, instalar o tradutor

```bash
npx vinext init --platform=cloudflare
```

Ele acrescenta comandos novos **ao lado** dos antigos. O `npm run dev` do Next.js continua funcionando, e dá para comparar os dois.

| Comando criado | Faz |
| --- | --- |
| `npm run dev:vinext` | Desenvolver com o Vite |
| `npm run build:vinext` | Montar a versão final |
| `npm run start:vinext` | Rodar a versão final no computador |
| `npm run deploy:vinext` | Publicar na Cloudflare |

## Rodando no motor da Cloudflare

Este app foi montado com o vinext 1.4.9 e aberto no `wrangler dev`, **no computador**. Nada foi publicado:

```text a página, o produto e a API
/              Loja ver a caneca
/produtos/7    Caneca azul
/produtos/99   Produto não encontrado
/api/hora      {"rodando_em":"Cloudflare-Workers"}
```

O HTML já chegou **com o nome do produto dentro**. Foi o servidor que desenhou, e não o navegador. A última linha mostra onde o código rodou: `Cloudflare-Workers`.

## O que funciona no vinext

Segundo a tabela da documentação, em dezembro de 2026:

| Recurso | Situação |
| --- | --- |
| App Router e Pages Router | Funcionam |
| Server Components e Server Actions | Funcionam |
| Páginas no servidor, com *streaming* | Funcionam |
| Páginas prontas e exportação de arquivos | Funcionam |
| ISR (página guardada e refeita de tempos em tempos) | Funciona |
| `middleware.ts` e `proxy.ts` | Funcionam |
| Otimização de imagens | **Em parte** |
| Módulos `next/*` | **Quase todos**: veja o painel de compatibilidade |

## Site sem servidor

Se o seu app não usa nada do servidor, talvez nem precise de tradutor. Com `output: "export"`, o Next.js gera **só arquivos** na pasta `out`. Aí ele é um [site estático](/conceitos/site-estatico-em-workers), sem pedido cobrado. Veja [exportação estática no Next.js](/conceitos/exportacao-estatica-no-nextjs).

```ramos
Qual caminho?
Olhe para o que o app usa
Só páginas prontas -> exportação estática
App novo com servidor -> vinext
App que já roda com OpenNext -> continue e acompanhe o vinext
O vinext check apontou algo essencial -> espere ou mude aquele trecho
```

> [!nao] Página no servidor gasta pedido
>
> No site de arquivos, a visita é de graça. Aqui, **cada página desenhada é um pedido do Worker** e gasta tempo de processamento. Guarde no cache o que não muda a cada visita e acompanhe [os limites](/conceitos/limites-e-preco-dos-workers).

> [!atencao] "100% compatível" não é teste
>
> O `vinext check` lê o código e procura o que conhece. Ele não abre a sua loja nem faz uma compra. Rode o app inteiro no computador, passe pelas telas que dão dinheiro e só então troque o endereço.
