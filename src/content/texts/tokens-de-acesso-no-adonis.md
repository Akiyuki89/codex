> [!definicao]
>
> Um **token de acesso** é um código longo e secreto que um programa envia em cada pedido para provar quem é. É a forma de entrar para quem não tem navegador: um aplicativo, um script, outro sistema.

> [!analogia] A chave do manobrista
>
> Alguns carros têm uma segunda chave. Ela liga o motor, mas **não abre o porta-malas**. Você a entrega ao manobrista sem medo. Se ela sumir, você cancela só aquela, e a sua continua valendo. Cada token é uma chave de manobrista.

```animacao
chave-do-manobrista-adonisjs
```

## Criar

O kit de API já tem a tabela, o guard `api` e a rota de login. Dá também para criar um token com nome, limite e prazo:

```ts start/routes.ts
import { middleware } from '#start/kernel'
import User from '#models/user'

router
  .post('/chaves', async ({ auth }) => {
    const token = await User.accessTokens.create(auth.getUserOrFail(), ['reservas:ler'], {
      name: 'Planilha do financeiro',
      expiresIn: '30 days',
    })
    return { token: token.value!.release(), vence: token.expiresAt }
  })
  .use(middleware.auth())

router
  .get('/reservas', async ({ auth }) => {
    const user = auth.getUserOrFail()
    user.currentAccessToken?.authorize('reservas:ler')
    return user.related('reservas').query().select('id', 'entrada').orderBy('id')
  })
  .use(middleware.auth())

router
  .delete('/reservas/:id', async ({ auth, response }) => {
    if (auth.getUserOrFail().currentAccessToken?.denies('reservas:apagar')) {
      return response.forbidden({ mensagem: 'Esta chave só lê' })
    }
    return response.noContent()
  })
  .use(middleware.auth())
```

O texto `reservas:ler` é inventado por você. É a **habilidade** do token. Sem a lista, ele nasce com `['*']`, que pode tudo.

## Usar

```bash
LOGIN=$(curl http://localhost:3333/api/v1/auth/login \
  -d email=bia@pousada.test -d password=so-para-treino |
  node -p 'JSON.parse(require("fs").readFileSync(0)).data.token')

CHAVE=$(curl -X POST http://localhost:3333/chaves -H "authorization: Bearer $LOGIN" |
  node -p 'JSON.parse(require("fs").readFileSync(0)).token')

echo "${CHAVE:0:12}…"
curl http://localhost:3333/reservas -H "authorization: Bearer $CHAVE"
curl -X DELETE http://localhost:3333/reservas/1 -H "authorization: Bearer $CHAVE"
curl http://localhost:3333/reservas -H 'authorization: Bearer oat_inventado'
```

```text Saída
oat_Mg.TjA2O…
[{"id":1,"entrada":"2027-01-10"},{"id":3,"entrada":"2027-02-05"}]
{"mensagem":"Esta chave só lê"}
{"errors":[{"message":"Unauthorized access"}]}
```

A chave da planilha lê e não apaga. Um código inventado não entra. O começo `oat_` existe para programas que procuram segredos vazados: se alguém publicar a chave no GitHub, fica fácil reconhecê-la.

## O que fica no banco

```ts rascunho.ts
import User from '#models/user'

const bia = await User.findByOrFail('email', 'bia@pousada.test')

for (const token of await User.accessTokens.all(bia)) {
  console.log(token.identifier, token.name, token.abilities, token.lastUsedAt !== null)
}

const apagados = await User.accessTokens.deleteAll(bia)
console.log('cancelados:', apagados)
```

```text Saída
2 Planilha do financeiro [ 'reservas:ler' ] true
1 null [ '*' ] true
cancelados: 2
```

O valor do token não está ali. O banco guarda só um **hash** dele. Por isso você mostra o código uma vez, na criação, e avisa: “copie agora”. O `lastUsedAt` ajuda a achar chaves esquecidas.

Para cancelar uma só, use `User.accessTokens.delete(user, id)`. O efeito é imediato.

## E o JWT?

| | Token do Adonis | JWT |
| --- | --- | --- |
| O que é | Um número sorteado | Dados assinados |
| Conferir | Uma consulta ao banco | Só a assinatura |
| Cancelar | Apaga a linha | Difícil antes de vencer |
| Mudou o cargo da pessoa? | Vale na hora | Só quando renovar |

O Adonis escolheu o primeiro porque **cancelar** importa. O JWT faz sentido entre muitos serviços que não dividem um banco. Existem pacotes da comunidade para isso.

> [!sim] Um token por uso
>
> Um para o celular, outro para a planilha, com nomes claros. Quando um vazar, você cancela aquele.

> [!nao] Token no navegador
>
> Guardar no `localStorage` deixa qualquer script da página ler. Se o front-end é seu e está no mesmo domínio, use a [sessão](/conceitos/login-com-sessao-no-adonis).

> [!atencao] Dê um prazo
>
> Por padrão, o token **não vence**. Defina `expiresIn` ao criar, ou para todos no model: `DbAccessTokensProvider.forModel(User, { expiresIn: '30 days' })`.
