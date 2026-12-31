> [!definicao]
>
> **Preparar o front** é gerar a versão final com o **build** e conferir essa versão. O resultado é uma pasta de arquivos parados, prontos para entregar.

> [!analogia] O móvel desmontado na caixa
>
> Na oficina há serra, cola e lixa. O cliente recebe **a caixa pronta**, sem as ferramentas. A pasta `src` é a oficina. A pasta `dist` é a caixa.

```animacao
caixa-do-movel-deploys
```

## Gere a caixa

```bash
cd web
npm run build
```

```text
vite v8.4.6 building client environment for production...
✓ 15 modules transformed.
dist/index.html                  0.32 kB │ gzip:  0.23 kB
dist/assets/index-TxXPoxGu.js  218.71 kB │ gzip: 68.55 kB

✓ built in 485ms
```

O nome `index-TxXPoxGu.js` muda quando o conteúdo muda. Assim o navegador sabe que chegou coisa nova.

Cada ferramenta tem a sua pasta de saída:

| Ferramenta | Comando | Pasta |
| --- | --- | --- |
| Vite (React, Vue, Svelte) | `npm run build` | `dist` |
| Create React App (projetos antigos) | `npm run build` | `build` |
| Angular | `ng build` | `dist/<projeto>/browser` |
| Next.js exportado | `next build` com `output: "export"` | `out` |

## Abra a caixa antes de enviar

```bash
npm run preview
```

O `preview` serve a pasta `dist` no seu computador. O `npm run dev` **não** serve de teste final: ele usa a oficina, e não a caixa.

## O 404 do F5

O Recados tem a tela `/sobre`. Clicando no link, funciona. Você aperta **F5** e recebe 404. O motivo:

**Quem responde a cada pedido**

```fluxo
Clique no link: o JavaScript troca a tela, e o servidor nem fica sabendo
F5 em /sobre: o navegador pede ao servidor um arquivo chamado sobre
O servidor procura na pasta dist e não encontra
Ele responde 404
```

A cura é uma regra só: **se o arquivo não existe, devolva o `index.html`**. O JavaScript carrega, lê o endereço e mostra a tela certa. Cada plataforma escreve essa regra do seu jeito:

| Plataforma | Onde fica a regra |
| --- | --- |
| Netlify | [`_redirects` ou `netlify.toml`](/conceitos/redirecionamentos-na-netlify) |
| Vercel | [`vercel.json`](/conceitos/vercel-json) |
| Square Cloud | [`index.html` renomeado para `spa.html`](/conceitos/deploy-do-front-na-square-cloud) |
| VPS com nginx | [`try_files`](/conceitos/nginx-no-vps) |

> [!sim] Teste o F5 logo no primeiro deploy
>
> Abra uma rota que não seja a inicial e atualize. Trinta segundos agora poupam uma reclamação depois.

> [!nao] Publicar com `npm run dev`
>
> O modo de desenvolvimento é pesado, mostra erros por dentro e não foi feito para visitas.

> [!atencao] Next.js, Nuxt e Astro são outra história
>
> Eles podem ter rotas que rodam no servidor. Nesses casos a plataforma precisa executar código, e a regra do `index.html` **não** se aplica.
