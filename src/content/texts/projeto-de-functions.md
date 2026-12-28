> [!definicao]
>
> Um **projeto de funções** é uma pasta com um arquivo `project.yml` e as funções dentro. Ele é publicado em um **namespace**, que é um espaço separado na sua conta: um para testes, outro para produção.

> [!analogia] O fichário de receitas
>
> O fichário tem **divisórias** (sobremesas, sucos), e dentro delas ficam as **receitas**. Na capa, uma folha explica quanto tempo e que panela cada uma pede. O pacote é a divisória, a função é a receita, e o `project.yml` é a folha da capa.

```animacao
fichario-de-receitas-digitalocean
```

## A pasta

```arvore
quiosque-funcoes/
  project.yml
  .env
  packages/
    avisos/
      contato/
        index.js
        package.json
```

O nome da função vira `avisos/contato`.

## A folha da capa

```yaml project.yml
packages:
  - name: avisos
    functions:
      - name: contato
        runtime: nodejs:24
        web: true
        limits:
          timeout: 10000
          memory: 256
        environment:
          CHAVE_DO_EMAIL: "${CHAVE_DO_EMAIL}"
```

- `runtime` fixa a versão da linguagem.
- `web: true` dá um endereço público à função.
- `timeout` é em milésimos de segundo: aqui, 10 segundos.
- `${CHAVE_DO_EMAIL}` vem do arquivo `.env`, que **não** vai para o Git.

## Do zero ao ar

```bash
doctl serverless install
doctl serverless namespaces create --label quiosque-testes --region nyc1
doctl serverless deploy quiosque-funcoes
doctl serverless functions invoke avisos/contato --param nome:Ana
doctl serverless functions get avisos/contato --url
```

Enquanto escreve, deixe `doctl serverless watch quiosque-funcoes` aberto: ele publica de novo a cada arquivo salvo.

## Ver o que aconteceu

```bash
doctl serverless activations list
doctl serverless activations logs --last
```

**Ativação** é cada vez que a função rodou.

## Quem pode chamar

| `web` ou `webSecure` | Quem chama |
| --- | --- |
| `web: true` | Qualquer pessoa com o endereço |
| `webSecure: "um-segredo"` | Quem manda o segredo no cabeçalho `X-Require-Whisk-Auth` |
| `web: false` | Só quem tem a chave do namespace |

## Dentro de um app

A função também pode ser um **componente** do [App Platform](/conceitos/componentes-do-app-platform). Aí ela ganha o domínio do app, publicação pelo Git e volta de versão. O `project.yml` é o mesmo.

> [!sim] Confira o que chega
>
> O pedido pode vir de qualquer um. Antes de usar, verifique tamanho e formato de cada campo, e nunca monte SQL juntando texto.

> [!nao] Pacotes demais
>
> A função pronta tem limite de 48 MB, e quanto maior, mais lenta a partida. Traga só a biblioteca que usa.

> [!atencao] Publicar sobrescreve
>
> O `deploy` troca as funções de mesmo nome do namespace **conectado**. Antes de publicar em produção, rode `doctl serverless status` e veja em qual você está.
