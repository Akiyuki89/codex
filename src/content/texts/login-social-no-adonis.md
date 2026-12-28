> [!definicao]
>
> O **login social** deixa a pessoa entrar com uma conta que ela já tem, como a do Google. O **Ally** é o pacote oficial do Adonis para isso. Por baixo, ele usa um padrão chamado **OAuth**.

> [!analogia] O amigo em comum
>
> Você chega a uma festa sem conhecer o dono. Um amigo dos dois diz: “pode deixar, é a Bia, eu conheço”. O dono confia no amigo e abre a porta. Ele nunca pediu o seu documento. O Google é o amigo. O dono só decide se **aceita** quem o amigo apresenta.

```animacao
amigo-em-comum-adonisjs
```

## O caminho

**Entrar com o GitHub**

```fluxo
A pessoa clica em Entrar com GitHub
A sua rota manda o navegador para o GitHub
Ela aceita lá, na página do GitHub
O GitHub devolve o navegador à sua rota de volta
O Ally troca o código recebido pelos dados da pessoa
Você acha ou cria o usuário, e faz o login
```

A senha dela nunca passa por você.

## Configurar

```bash
node ace add @adonisjs/ally --providers=github
```

No site do GitHub, crie um aplicativo OAuth e copie as duas chaves para o `.env`, em `GITHUB_CLIENT_ID` e `GITHUB_CLIENT_SECRET`. O arquivo criado é este:

```ts config/ally.ts
import env from '#start/env'
import { defineConfig, services } from '@adonisjs/ally'

const allyConfig = defineConfig({
  github: services.github({
    clientId: env.get('GITHUB_CLIENT_ID'),
    clientSecret: env.get('GITHUB_CLIENT_SECRET'),
    callbackUrl: `${env.get('APP_URL')}/oauth/github/callback`,
    scopes: ['read:user', 'user:email'],
  }),
})

export default allyConfig

declare module '@adonisjs/ally/types' {
  interface SocialProviders extends InferSocialProviders<typeof allyConfig> {}
}
```

O `scopes` é o que você pede para ver. Peça o mínimo: quanto mais, mais gente desiste na tela de aceite.

## As duas rotas

```ts app/controllers/github_controller.ts
import type { HttpContext } from '@adonisjs/core/http'
import string from '@adonisjs/core/helpers/string'
import User from '#models/user'

export default class GithubController {
  async ir({ ally }: HttpContext) {
    return ally.use('github').redirect()
  }

  async voltar({ ally, auth, response, session }: HttpContext) {
    const github = ally.use('github')

    if (github.accessDenied()) {
      session.flash('error', 'Você cancelou a entrada')
      return response.redirect().toPath('/login')
    }

    const pessoa = await github.user()
    if (!pessoa.email || pessoa.emailVerificationState !== 'verified') {
      session.flash('error', 'Confirme o seu e-mail no GitHub primeiro')
      return response.redirect().toPath('/login')
    }

    const user = await User.firstOrCreate(
      { email: pessoa.email },
      { fullName: pessoa.name, password: string.random(40) }
    )
    await auth.use('web').login(user)
    return response.redirect().toIntended('/')
  }
}
```

```ts start/routes.ts
router.get('/oauth/github', [controllers.Github, 'ir'])
router.get('/oauth/github/callback', [controllers.Github, 'voltar'])
```

A primeira rota só redireciona. Veja para onde:

```bash
curl -o /dev/null -w '%{redirect_url}' http://localhost:3333/oauth/github | tr '&?' '\n\n'
```

```text Saída
https://github.com/login/oauth/authorize
redirect_uri=http%3A%2F%2Flocalhost%3A3333%2Foauth%2Fgithub%2Fcallback
client_id=placeholder
scope=read%3Auser+user%3Aemail
state=(um código sorteado)
```

O `state` é um código guardado num cookie. Na volta, o Ally compara. Se não bater, alguém tentou empurrar um login que não começou aqui, e o pedido é recusado.

> [!nao] O e-mail não verificado
>
> Imagine um provedor que aceita qualquer e-mail sem conferir. Alguém cria lá uma conta com o e-mail da sua gerente, entra na pousada e **vira** a gerente. É por isso que o código exige `verified`. Alguns provedores não informam isso: nesse caso, peça a confirmação por e-mail.

> [!sim] Sem senha utilizável
>
> O usuário nasce com uma senha sorteada que ninguém conhece. Se ele quiser entrar por senha depois, usa “esqueci a senha”.

## Erros comuns

| Aviso | Causa |
| --- | --- |
| `redirect_uri` não confere | O endereço cadastrado no provedor é diferente, até numa barra |
| `E_OAUTH_STATE_MISMATCH` | O cookie se perdeu, por trocar `localhost` por `127.0.0.1` no meio |
| Volta sem e-mail | Faltou o escopo, ou a pessoa escondeu o e-mail |

> [!atencao] Guarde o id, não só o e-mail
>
> A pessoa pode trocar de e-mail no GitHub. Numa tabela `contas_sociais`, com provedor e `pessoa.id`, você a reconhece mesmo assim. E permite ligar Google e GitHub à mesma conta.
