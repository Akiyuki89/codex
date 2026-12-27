> [!definicao]
>
> Neste laboratório, você publica uma página do **quiosque** no [App Platform](/conceitos/app-platform). É o caminho mais curto entre um arquivo no seu computador e um endereço com HTTPS que qualquer pessoa abre.

## O que você vai montar

**Do computador ao visitante**

```fluxo
Seu computador | git push
GitHub | guarda o código
App Platform | constrói e publica
CDN | entrega perto do visitante
```

## 1. A página

```bash
mkdir quiosque-site && cd quiosque-site
git init -b main
mkdir -p site .do
```

```html site/index.html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Quiosque da Ana</title>
    <link rel="stylesheet" href="estilo.css" />
  </head>
  <body>
    <main>
      <h1>Quiosque da Ana</h1>
      <p>Água de coco gelada, das 8h às 18h.</p>
    </main>
  </body>
</html>
```

```css site/estilo.css
body {
  font-family: system-ui, sans-serif;
  margin: 0;
  padding: 3rem 1.5rem;
  background: #fdf6e3;
  color: #2b2b2b;
}

main {
  max-width: 40rem;
  margin: 0 auto;
}
```

Abra o `index.html` no navegador. Se funciona ali, vai funcionar lá.

## 2. A receita

```yaml .do/app.yaml
name: quiosque-site
region: nyc

static_sites:
  - name: site
    github:
      repo: ana/quiosque-site
      branch: main
      deploy_on_push: true
    source_dir: site
    environment_slug: html
    error_document: 404.html
```

Troque `ana/quiosque-site` pelo seu usuário e repositório. `environment_slug: html` avisa que são arquivos prontos: não há nada para construir. Em um projeto com React ou Vue, sai essa linha e entram `build_command: npm run build` e `output_dir: dist`.

```html site/404.html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <title>Página não encontrada</title>
  </head>
  <body>
    <p>Esta página não existe. <a href="/">Voltar ao começo</a></p>
  </body>
</html>
```

## 3. Subir para o GitHub

Crie um repositório vazio no site do GitHub e envie:

```bash
git add .
git commit -m "Primeira versão do site"
git remote add origin git@github.com:ana/quiosque-site.git
git push -u origin main
```

## 4. Dar acesso ao App Platform

Só na primeira vez: no painel, em **Create**, **App Platform**, escolha GitHub e autorize. Marque **só este repositório**. Pode fechar a tela sem terminar: a autorização fica.

## 5. Criar

```bash
doctl apps spec validate .do/app.yaml
doctl apps create --spec .do/app.yaml --wait
doctl apps list --format ID,Spec.Name,DefaultIngress
```

A última coluna mostra o endereço, que termina em `ondigitalocean.app`. Abra e veja o cadeado do HTTPS.

## 6. Mudar e ver mudar

Troque o horário no `index.html` e envie:

```bash
git commit -am "Novo horário"
git push
doctl apps list-deployments ID_DO_APP
```

Em um ou dois minutos, a página muda. Você não entrou em servidor nenhum.

## 7. Quebrar de propósito

Mude `source_dir` para `sitio`, que não existe, e atualize:

```bash
doctl apps update ID_DO_APP --spec .do/app.yaml --wait
```

A publicação falha, e o **site antigo continua no ar**. Leia o motivo com `doctl apps logs ID_DO_APP site --type build` e desfaça.

## 8. Domínio, se você tiver um

Siga [domínios no App Platform](/conceitos/dominios-e-rede-no-app-platform). O certificado é por conta deles.

## Limpar

```bash
doctl apps delete ID_DO_APP
```

## Confira se aprendeu

- [ ] Onde está escrito qual pasta vira o site?
- [ ] O que dispara uma publicação nova?
- [ ] Por que a publicação com erro não derrubou o site?
- [ ] O que mudaria no arquivo para um projeto em React?

> [!atencao] O repositório é a verdade
>
> Mudou algo no painel? Baixe a receita com `doctl apps spec get ID_DO_APP` e guarde no Git. Senão, a próxima atualização pelo arquivo desfaz a mudança.
