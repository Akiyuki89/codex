> [!definicao]
>
> Um front pronto é uma pasta de arquivos. No Heroku, um programa pequeno precisa ficar ligado **entregando** esses arquivos.

> [!analogia] Um funcionário para entregar panfletos
>
> Panfleto pode ficar em um **suporte na porta**, e cada um pega o seu. No Heroku não há suporte: você **contrata alguém** para ficar de pé entregando.

```animacao
suporte-de-panfletos-heroku
```

## Vale a pena?

| Situação | Melhor caminho |
| --- | --- |
| Front separado da API | [Netlify](/conceitos/deploy-do-front-na-netlify) ou [Vercel](/conceitos/deploy-do-front-na-vercel), grátis |
| A própria API já entrega o front | Um dyno só, no mesmo app |
| Next.js com servidor | Heroku serve, com `next start -p $PORT` |

## Um dyno só para o front

```bash
cd web
npm install serve
```

```text web/Procfile
web: serve -s dist -l tcp://0.0.0.0:$PORT
```

- `-s` quer dizer *single page*: rota desconhecida recebe o `index.html`.
- `-l` é onde escutar. O Heroku preenche `$PORT`.

O teste com a pasta do Recados:

```text
/                200 text/html
/sobre           200 text/html
/assets/nao.js   200 text/html
```

A terceira linha é o preço da regra: arquivo que não existe também recebe a página.

```bash
heroku create recados-web
heroku config:set VITE_API_URL=https://<endereço-da-api>
git subtree push --prefix web heroku main
```

A variável precisa existir **antes** do push, porque o Vite a escreve no build.

## Front e API no mesmo app

O Express pode entregar a pasta pronta. Acrescente no fim do `app.js`, depois das rotas:

```js app.js
app.use(express.static("dist"));

app.get("/{*resto}", (req, res) => {
  res.sendFile("index.html", { root: "dist" });
});
```

O `/{*resto}` é a escrita do Express 5 para "qualquer endereço". O antigo `"*"` dá erro.

> [!sim] Mande guardar em cache
>
> `express.static("dist", { maxAge: "1y", immutable: true, index: false })` só para a pasta `assets`, em que os nomes mudam a cada build.

> [!nao] `web: vite preview`
>
> O próprio Vite avisa que o preview é para conferência no seu computador. E ele é `devDependency`: some antes de o dyno ligar.

> [!atencao] Dois apps, dois CORS
>
> Com front e API em apps separados, `WEB_URL` precisa ser o endereço exato do front, com `https` e sem barra no final.
