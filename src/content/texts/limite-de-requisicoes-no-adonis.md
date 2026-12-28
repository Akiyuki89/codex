> [!definicao]
>
> Um **limite de requisições** diz quantos pedidos cada pessoa pode fazer em um período. Quem passa espera. Serve contra robôs que testam senhas, scripts com defeito e gente gulosa.

> [!analogia] O balanço do parquinho
>
> Só há um balanço, e a fila é grande. A regra é: dez impulsos e **dá a vez**. Ninguém é expulso do parque: quem já foi espera e volta. Sem a regra, uma criança fica a tarde toda, e as outras vão embora.

```animacao
balanco-do-parquinho-adonisjs
```

## Instalar

O pacote não vem no kit:

```bash
node ace add @adonisjs/limiter
```

Ele pergunta onde guardar a contagem:

| Onde | Quando |
| --- | --- |
| `memory` | Desenvolvimento, ou um processo só. Reiniciou, zerou |
| `database` | Já tenho o banco e o movimento é normal. Ele cria a tabela |
| `redis` | Vários servidores ou muito movimento |

## Um limite para a API

```ts start/limiter.ts
import limiter from '@adonisjs/limiter/services/main'

export const limiteDaApi = limiter.define('api', ({ auth, request }) => {
  if (auth.user) {
    return limiter.allowRequests(100).every('1 minute').usingKey(`user_${auth.user.id}`)
  }
  return limiter.allowRequests(3).every('1 minute').usingKey(`ip_${request.ip()}`)
})
```

A **chave** diz de quem é a conta. Quem entrou é contado pelo id. O visitante, pelo endereço IP. O resultado é um [middleware](/conceitos/middleware-do-adonis):

```ts start/routes.ts
import { limiteDaApi } from '#start/limiter'
import Quarto from '#models/quarto'

router.get('/quartos', () => Quarto.query().select('id', 'nome')).use(limiteDaApi)
```

```bash
for i in 1 2 3 4; do
  curl -o /dev/null -w "%{http_code} restam %header{x-ratelimit-remaining}\n" \
    http://localhost:3333/quartos
done
curl -i http://localhost:3333/quartos | grep -iE '^HTTP|retry-after|errors'
```

```text O quarto pedido já não passa
200 restam 2
200 restam 1
200 restam 0
429 restam 0
HTTP/1.1 429 Too Many Requests
retry-after: 60
{"errors":[{"message":"Too many requests","retryAfter":60}]}
```

O `retry-after` diz quantos segundos esperar. Um bom cliente lê isso e volta depois.

## No login, conte os erros

Limitar todos os logins atrapalha quem acerta. O `penalize` só gasta uma tentativa quando algo **falha**:

```ts app/controllers/access_tokens_controller.ts
import User from '#models/user'
import { loginValidator } from '#validators/user'
import limiter from '@adonisjs/limiter/services/main'
import type { HttpContext } from '@adonisjs/core/http'

export default class AccessTokensController {
  async store({ request, response }: HttpContext) {
    const { email, password } = await request.validateUsing(loginValidator)

    const erros = limiter.use({ requests: 5, duration: '1 min', blockDuration: '20 min' })
    const chave = `login_${request.ip()}_${email.toLowerCase()}`

    const [espera, user] = await erros.penalize(chave, () =>
      User.verifyCredentials(email, password)
    )
    if (espera) {
      return response.tooManyRequests({ mensagem: 'Muitas tentativas. Tente mais tarde.' })
    }

    const token = await User.accessTokens.create(user)
    return { token: token.value!.release() }
  }

  async destroy({ auth }: HttpContext) {
    await auth.use('api').invalidateToken()
    return { ok: true }
  }
}
```

```bash
for i in 1 2 3 4 5 6; do
  curl -o /dev/null -w '%{http_code} ' http://localhost:3333/api/v1/auth/login \
    -d email=bia@pousada.test -d password=errada
done
curl http://localhost:3333/api/v1/auth/login \
  -d email=bia@pousada.test -d password=so-para-treino
```

```text Seis erros, e depois a senha certa
400
400
400
400
400
429
{"mensagem":"Muitas tentativas. Tente mais tarde."}
```

Bloqueada, nem a senha certa entra. A chave junta o **IP e o e-mail**: assim um curioso não tranca a conta da Bia para ela, que está em outra rede.

> [!nao] Todo mundo com o mesmo IP
>
> Atrás de um proxy ou da nuvem, `request.ip()` pode dar o endereço **do proxy**. Aí todos dividem um contador só. Configure o `trustProxy` em `config/app.ts`, como em [deploy](/conceitos/deploy-do-adonis).

> [!sim] Aperte o que custa caro
>
> Login, cadastro, recuperar senha, envio de e-mail e relatório pesado pedem limites curtos. Uma lista pública aguenta um limite folgado.

> [!atencao] Meça antes de barrar
>
> Com `.dryRun()`, o pedido passa e o evento `limit:exceeded` avisa quem **teria** sido barrado. Deixe uma semana assim, veja os números e só então ligue de verdade.
