> [!definicao]
>
> Sem SSR, uma aplicação Angular é uma **pasta de arquivos**. Publicar é copiá-la para um lugar que os entregue. Três ajustes separam “funciona aqui” de “funciona no ar”: o **endereço que recarrega**, o **cache** e a **pasta certa**.

> [!analogia] Abrir a filial
>
> A receita já foi aprovada. Falta o básico da rua: a **placa** no lugar, o porteiro que sabe para onde mandar quem chega perguntando por uma sala, e a troca do cartaz da vitrine **no dia** em que o cardápio muda.

```animacao
abrir-a-filial-angular
```

## A pasta certa

```bash
ng build
```

Publique **`dist/clinica/browser`**. Quem publica `dist/clinica` abre o site e vê uma lista de pastas, ou um 404.

## O 404 ao recarregar

Navegando por dentro, `/pets/7` abre. Aperte F5, e vem **404**. O arquivo `/pets/7` não existe: quem conhece esse caminho é o [router](/conceitos/rotas-no-angular), que só acorda depois que o `index.html` chega.

A regra é: **se o arquivo não existe, devolva o `index.html`**.

```text public/_redirects, na Netlify
/*  /index.html  200
```

```nginx nginx.conf
server {
  listen 80;
  root /usr/share/nginx/html;

  location / {
    try_files $uri $uri/ /index.html;
    add_header Cache-Control "no-cache";
  }

  location ~* \.(js|css|woff2)$ {
    add_header Cache-Control "public, max-age=31536000, immutable";
  }
}
```

O que está na pasta `public` vai para a raiz do site, e por isso o `_redirects` mora lá.

## O cache

| Arquivo | Regra | Por quê |
| --- | --- | --- |
| `main-FB4S7FNB.js` | Guardar por um ano | Se mudar, muda de **nome** |
| `index.html` | Perguntar sempre | É ele que diz os nomes novos |

> [!nao] Guardar o `index.html`
>
> Você publica, e as pessoas continuam no site de ontem.

## A aba aberta durante a publicação

A pessoa abriu o site às 9h. Às 10h, você publicou. Às 11h, ela clica numa rota que ainda não tinha baixado, e o arquivo com o nome velho **não existe mais**. O clique parece não funcionar.

Mande carregar a página de novo quando isso acontecer:

```ts app.config.ts
import { ApplicationConfig, DOCUMENT, inject } from '@angular/core';
import { provideRouter, withNavigationErrorHandler } from '@angular/router';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(
      [],
      withNavigationErrorHandler(({ url, error }) => {
        const janela = inject(DOCUMENT).defaultView;
        if (/dynamically imported module|Importing a module/i.test(String(error))) {
          janela?.location.assign(url);
        }
      }),
    ),
  ],
};
```

O texto do erro muda de navegador para navegador, e por isso a expressão procura mais de um. Se a hospedagem deixar, manter os arquivos da versão anterior por alguns dias evita o problema.

## Numa subpasta

Para `empresa.example/clinica/`, avise o build:

```bash
ng build --base-href /clinica/
```

As duas barras contam. Sem elas, o navegador procura os arquivos na raiz.

## Onde publicar

| Tipo | Precisa de | Exemplos |
| --- | --- | --- |
| Sem SSR, ou `outputMode: "static"` | Entregar arquivos | Netlify, Cloudflare Pages, nginx |
| Com SSR | Node ligado | Um servidor, um contêiner, uma plataforma com suporte |

Com SSR, vão as duas pastas, `browser` e `server`, e o comando é `node dist/clinica/server/server.mjs`. Lembre dos [domínios permitidos](/conceitos/ssr-no-angular). Em site pré-montado, o arquivo para o endereço sem página é o **`index.csr.html`**.

> [!atencao] Deixe a máquina publicar
>
> Uma [integração contínua](/conceitos/deploy-com-github-actions) roda lint, testes e build a cada mudança, e só publica se tudo passar. Ninguém mais envia a pasta errada numa sexta à noite.
