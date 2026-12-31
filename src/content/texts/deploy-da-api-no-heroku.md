> [!definicao]
>
> Publicar no Heroku é um `git push` para um destino novo, chamado **heroku**.

> [!analogia] A segunda caixa de correio
>
> Você já manda cartas para um endereço, o GitHub. Agora acrescenta **outro endereço** à agenda. A carta é a mesma; o carteiro é que muda.

```animacao
segunda-caixa-de-correio-heroku
```

## Preparação

1. Crie a conta em `heroku.com` e cadastre o cartão em **Account Settings**, **Billing**.
2. Instale a CLI do Heroku pelo site oficial.
3. Entre:

```bash
heroku login
```

4. Confira na API: `process.env.PORT`, `npm start`, `engines.node` e o `package-lock.json` no Git. Está tudo em [preparar a API](/conceitos/preparar-a-api-para-o-deploy).

## Publicar

```bash
heroku create recados-api
heroku config:set WEB_URL=https://recados.exemplo.com
git push heroku main
```

O nome precisa ser único no mundo. Sem nome, o Heroku sorteia um.

## A API está em uma subpasta

No Recados, a API mora em `api/`, e o Heroku só olha a raiz. Envie apenas essa pasta:

```bash
git subtree push --prefix api heroku main
```

O comando monta um histórico só com `api/` e envia como se fosse a raiz.

## Ligar e conferir

```bash
heroku ps:scale web=1
heroku open
heroku logs --tail
```

O `logs --tail` fica aberto, mostrando cada pedido. Deixe em uma janela enquanto testa:

```bash
curl https://<endereço-do-app>/recados
```

O `heroku open` mostra o endereço certo: apps novos ganham um sufixo sorteado depois do nome.

## O que o Heroku faz com o Node

| Etapa | Detalhe |
| --- | --- |
| Instala | `npm ci`, a partir do lockfile |
| Constrói | Roda `npm run build`, se existir |
| Limpa | Remove as `devDependencies` |
| Liga | O comando `web` do Procfile, ou `npm start` |

Precisa de um build só para lá? Crie o script `heroku-postbuild`. Ele roda **no lugar** do `build`.

> [!sim] Fixe o Node
>
> Sem `engines`, o Heroku usa o Node 26. Uma troca de versão no padrão deles não deve ser a sua surpresa.

> [!nao] Criar o app de novo a cada erro
>
> O log diz a causa. Vários apps com banco viram vários itens na fatura.

> [!atencao] `git push heroku main` só envia o que tem commit
>
> Mudou o arquivo e "não mudou lá"? Rode `git status`.
