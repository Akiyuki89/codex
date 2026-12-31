> [!definicao]
>
> **Deploy contínuo** é ligar o repositório à Netlify. Dali em diante, `git push` é o seu botão de publicar.

> [!analogia] A assinatura do jornal
>
> Na banca, você vai buscar o jornal todo dia. Com a **assinatura**, ele chega sozinho sempre que sai uma edição. Conectar o Git é assinar.

```animacao
assinatura-do-jornal-netlify
```

## Passo a passo

1. Suba o projeto para o GitHub.
2. No painel da Netlify, escolha **Add new project** e a opção de importar um projeto existente.
3. Autorize o acesso ao GitHub. Dê acesso **só ao repositório** que interessa.
4. Escolha o repositório `recados`.
5. Preencha os campos:

| Campo | Valor para o Recados | O que é |
| --- | --- | --- |
| **Branch to deploy** | `main` | A branch que vira produção |
| **Base directory** | `web` | Onde está o `package.json` do front |
| **Build command** | `npm run build` | O comando que gera a pasta final |
| **Publish directory** | `web/dist` | A pasta que vai ao ar |

6. Em variáveis de ambiente, crie `VITE_API_URL` com o endereço da sua API.
7. Clique em **Deploy** e acompanhe o log.

A Netlify reconhece Vite, Astro, Next.js e outros, e já sugere os valores. Confira mesmo assim.

## Leia o log uma vez

O log mostra as mesmas etapas que você veria rodando `netlify build` no seu computador. Este é um trecho real:

```text
build.command from netlify.toml
$ npm run build
vite v8.4.6 building client environment for production...
✓ 15 modules transformed.
dist/index.html                  0.32 kB │ gzip:  0.23 kB
dist/assets/index-TxXPoxGu.js  218.71 kB │ gzip: 68.55 kB
(build.command completed in 395ms)

Netlify Build Complete
```

## Depois do primeiro

```bash
git add .
git commit -m "Troca o título"
git push
```

Em um ou dois minutos, o site mudou. Para subir um commit **sem** publicar, escreva `[skip netlify]` na mensagem.

## Escolha a versão do Node

O padrão do build é o Node 24. Para fixar a versão, ponha um arquivo `.nvmrc` na pasta base:

```text .nvmrc
24
```

> [!sim] Deixe a configuração no repositório
>
> Depois do primeiro deploy, passe os campos para um [netlify.toml](/conceitos/netlify-toml). Se alguém recriar o projeto, nada se perde.

> [!nao] Publicar direto na `main` sem olhar
>
> Use um pull request. A Netlify comenta nele o endereço de teste.

> [!atencao] Funciona aqui e quebra lá
>
> Quase sempre é maiúscula em nome de arquivo ou pacote instalado só na sua máquina. Rode `rm -rf node_modules && npm ci && npm run build` antes de culpar a plataforma.
