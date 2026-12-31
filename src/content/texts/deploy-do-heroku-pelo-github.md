> [!definicao]
>
> Em vez de você enviar o código para dois lugares, o **Heroku observa o GitHub** e publica quando a branch escolhida muda.

> [!analogia] A assinatura do pão
>
> Você pode ir à padaria todo dia. Ou deixar combinado: saiu fornada, **entregam na sua porta**. E ainda pedir: "só entregue se o padeiro provou antes".

```animacao
assinatura-do-pao-heroku
```

## Ligar

1. No painel do app, abra a aba **Deploy**.
2. Em **Deployment method**, escolha **GitHub** e autorize.
3. Procure o repositório e clique em **Connect**.
4. Em **Automatic deploys**, escolha a branch `main`.
5. Marque **Wait for CI to pass before deploy**.
6. Clique em **Enable Automatic Deploys**.

A opção do passo 5 só faz sentido se o repositório tem testes rodando no GitHub Actions ou em outro CI.

## Publicar uma branch na mão

Na mesma aba, o **Manual deploy** publica qualquer branch agora. É útil para testar uma mudança em um app de ensaio.

## E o monorepo?

A integração publica a **raiz**. No Recados, com `api/` e `web/`, há dois caminhos:

| Caminho | Como |
| --- | --- |
| Continuar pelo terminal | `git subtree push --prefix api heroku main` |
| GitHub Actions | O mesmo comando em um fluxo, com a chave do Heroku guardada como segredo |

```yaml .github/workflows/heroku.yml
name: Publicar a API
on:
  push:
    branches: [main]
    paths: ["api/**"]

jobs:
  publicar:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0
      - name: Enviar a pasta api
        env:
          HEROKU_API_KEY: ${{ secrets.HEROKU_API_KEY }}
        run: |
          git push "https://heroku:$HEROKU_API_KEY@git.heroku.com/recados-api.git" \
            "$(git subtree split --prefix api):refs/heads/main"
```

O `fetch-depth: 0` traz o histórico inteiro, que o `subtree` precisa. Este arquivo segue a documentação e não foi executado em uma conta real.

> [!sim] Proteja a `main`
>
> Exija revisão e testes no GitHub. Depois do automático, juntar na `main` **é** publicar.

> [!nao] Deixar o `git push heroku` e o automático ligados juntos
>
> Duas pessoas publicam versões diferentes, e ninguém sabe qual está no ar.

> [!atencao] "Repositório não aparece"
>
> Repositório de organização precisa que o administrador aprove o Heroku no GitHub.
