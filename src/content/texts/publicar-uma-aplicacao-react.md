> [!definicao]
>
> **Publicar** uma aplicação React feita com Vite é gerar os **arquivos finais** e colocá-los em um **servidor de arquivos**. Não há um Node rodando: quem trabalha é o navegador da pessoa.

> [!analogia] O livro na gráfica
>
> O escritor rabisca o rascunho à vontade. Para vender, a gráfica imprime uma **edição**, com número na capa. Saiu uma correção? Imprime-se a **2ª edição**, e ninguém corrige os livros que já estão nas casas. A vitrine da livraria sempre aponta para a edição mais nova.

```animacao
livro-na-grafica-react
```

## Imprimir a edição

```bash
npm run build
npm run preview
```

O primeiro comando gera a pasta `dist/`. O segundo a abre no seu computador, do jeito que vai para o ar.

```arvore
dist/
├── index.html # A vitrine: aponta para a edição atual
└── assets/
    ├── index-CWKV15x4.js # Edição com número no nome
    └── Relatorio-CyIfTRyY.js
```

Aquele código no nome é calculado a partir do **conteúdo**. Mudou uma letra, muda o nome.

## O 404 do F5

Você clica em “Produtos”, e funciona. Aperta F5 em `/produtos` e recebe 404. O clique foi resolvido pelo [React Router](/conceitos/o-que-e-o-react-router), no navegador. O F5 pergunta ao **servidor**, que procura um arquivo `produtos` e não acha.

O conserto é mandar o servidor devolver o `index.html` quando não houver arquivo:

```nginx nginx.conf
server {
  listen 80;
  root /usr/share/nginx/html;

  location / {
    try_files $uri /index.html;
    add_header Cache-Control "no-cache";
  }

  location /assets/ {
    try_files $uri =404;
    add_header Cache-Control "public, max-age=31536000, immutable";
  }
}
```

Na Netlify, na Cloudflare e na Vercel, é uma opção ou uma linha de configuração, com o nome de *SPA fallback* ou *rewrite*.

## O cache certo

| Arquivo | Regra | Por quê |
| --- | --- | --- |
| `index.html` | `no-cache`: pode guardar, mas pergunte antes de usar | É ele que aponta para a edição nova |
| `assets/*` | Um ano, `immutable` | O nome muda quando o conteúdo muda |

Inverter as duas é o defeito mais comum: “publiquei, e o cliente continua vendo a versão velha”.

Repare no `=404` dos `assets`. Sem ele, um arquivo antigo que sumiu voltaria como HTML, e o navegador acusaria um erro difícil de entender.

## Variáveis de ambiente

```bash .env.production
VITE_API_URL=https://api.exemplo.com
```

O Vite **escreve o valor dentro do JavaScript** na hora do build. Trocar a variável no servidor depois não muda nada: é preciso outro build. E tudo o que começa com `VITE_` é [público](/conceitos/seguranca-no-react).

## A aba que ficou aberta

A pessoa abriu o site de manhã. À tarde, você publicou, e os arquivos antigos sumiram. Ela clica no relatório, a aba pede `Relatorio-CyIfTRyY.js`, e o servidor diz que não existe:

```text
Failed to fetch dynamically imported module
```

O Vite avisa com um evento. Recarregue uma vez:

```ts recuperar.ts
window.addEventListener("vite:preloadError", (evento) => {
  const chave = "recarregou-em";
  const ultima = Number(sessionStorage.getItem(chave) ?? 0);
  if (Date.now() - ultima < 60_000) return; // já tentou: deixa o erro aparecer

  evento.preventDefault();
  sessionStorage.setItem(chave, String(Date.now()));
  window.location.reload();
});
```

Melhor ainda é **manter os arquivos da edição anterior** no ar por alguns dias.

## Automatize

```fluxo
Instalar: npm ci, com as versões exatas
Conferir: tipos, lint e testes
Construir: npm run build
Testar: Playwright contra a pasta dist
Publicar: enviar a dist
```

O [GitHub Actions](/conceitos/o-que-e-github-actions) faz isso a cada mudança aprovada.

## Lista antes de publicar

- [ ] `npm run preview` funciona, com F5 em uma página interna.
- [ ] Há um [error boundary](/conceitos/error-boundaries) em volta de tudo e um aviso de erros.
- [ ] `<title>`, ícone e descrição não são os do modelo.
- [ ] O endereço da API é o de produção.
- [ ] Você sabe voltar para a edição anterior, e já testou.

> [!nao] Publicar o npm run dev
>
> Aquele servidor é a mesa do escritor: lento, sem proteção e com o rascunho à mostra.

> [!atencao] Mapas de código
>
> Os arquivos `.map` traduzem o erro de produção para a linha original. Com `build: { sourcemap: "hidden" }`, eles são gerados sem que o navegador os procure. Envie-os ao serviço de monitoramento e **não os publique**: neles está o seu código inteiro, com comentários.
