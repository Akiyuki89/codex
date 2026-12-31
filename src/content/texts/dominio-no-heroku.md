> [!definicao]
>
> O Heroku entrega um **alvo DNS** para cada domínio que você cadastra. O seu DNS aponta para esse alvo, e nunca para um número.

> [!analogia] O food truck
>
> O food truck muda de vaga. Se você divulgar "rua tal, número 12", amanhã está errado. Então divulga: "**pergunte na página dele** onde está hoje". O alvo DNS é essa página.

```animacao
food-truck-heroku
```

## www ou subdomínio

```bash
heroku domains:add api.recados.exemplo.com
heroku domains
```

O segundo comando mostra o alvo, um nome sorteado:

```text
Domain Name               DNS Record Type   DNS Target
api.recados.exemplo.com   CNAME             whispering-willow-5678.herokudns.com
```

No seu DNS, crie um `CNAME` com o nome `api.recados` e esse valor.

## O domínio sem www

A regra do DNS não aceita `CNAME` na raiz. Alguns serviços oferecem um parecido, chamado `ALIAS`, `ANAME` ou "CNAME na raiz":

```ramos
Meu DNS tem ALIAS ou ANAME?
Tem -> crie na raiz, com o alvo do heroku domains
É Cloudflare -> aceita CNAME na raiz
Só tem registro A -> use www e redirecione a raiz, ou leve o DNS para outro serviço
```

## HTTPS

```bash
heroku certs:auto:enable
heroku certs:auto
```

O primeiro liga. O segundo mostra o andamento; costuma levar de 45 a 60 minutos. A renovação é automática.

## Forçar o HTTPS

O Heroku atende também em `http`. Quem redireciona é o seu programa. O Heroku avisa como o visitante chegou em um cabeçalho:

```js app.js
app.use((req, res, next) => {
  const seguro = req.headers["x-forwarded-proto"] !== "http";
  if (seguro) return next();
  res.redirect(308, `https://${req.hostname}${req.originalUrl}`);
});
```

Em casa não há esse cabeçalho, então nada muda.

> [!sim] Teste com `dig`
>
> `dig +short api.recados.exemplo.com` precisa mostrar o alvo do `herokudns.com`.

> [!nao] Apontar o CNAME para o endereço `herokuapp.com`
>
> O certificado automático não confere. Use sempre o alvo do `heroku domains`.

> [!atencao] Apagou o app? Apague o DNS
>
> Um registro apontando para um app que não existe mais pode ser tomado por outra pessoa, que passa a responder no **seu** nome.
