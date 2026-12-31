> [!definicao]
>
> **Config vars** são as variáveis de ambiente do Heroku. Ficam no app, fora do Git, e chegam ao programa em `process.env`.

> [!analogia] Trocar a senha do cofre
>
> Quando a senha muda, todos os funcionários **saem e entram de novo** para receber a nova. Trocar cinco senhas, uma por vez, esvazia a loja cinco vezes.

```animacao
senha-do-cofre-heroku
```

## Pelo terminal

```bash
heroku config:set WEB_URL=https://recados.exemplo.com LOG_LEVEL=info
heroku config
heroku config:get WEB_URL
heroku config:unset LOG_LEVEL
```

O primeiro comando muda duas de uma vez: uma release, um reinício.

## Pelo painel

Aba **Settings**, botão **Reveal Config Vars**.

## Trazer para casa

```bash
heroku config --shell > .env
heroku local
```

O arquivo passa a ter segredos de produção. Confira se o `.env` está no `.gitignore` e, melhor ainda, use valores de teste no seu computador.

## Reinício e versão

Uma mudança cria uma release, como um deploy. Ela aparece em `heroku releases`:

```text
v12  Set WEB_URL config vars
v11  Deploy 8a1c0d2
```

Por isso, voltar para a `v11` também devolve o valor antigo de `WEB_URL`.

## Build e execução

No caminho do buildpack, as config vars existem **também durante o build**. É assim que `VITE_API_URL` funciona. Com Docker e `heroku.yml`, não: lá o build recebe apenas o que está em `build.config`.

> [!sim] Segredo com espaço ou `$` vai entre aspas simples
>
> `heroku config:set SENHA='a$b c'`. Sem elas, o terminal troca o `$b` por vazio.

> [!nao] Editar a `DATABASE_URL` na mão
>
> Ela é do add-on. O Heroku troca o valor quando mexe no banco.

> [!atencao] O comando fica no histórico
>
> Quem abre o seu terminal vê a senha digitada. Para valores sensíveis, prefira o painel.
