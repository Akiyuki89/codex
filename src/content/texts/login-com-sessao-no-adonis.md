> [!definicao]
>
> No **login com sessão**, o servidor confere a senha uma vez e guarda na [sessão](/conceitos/sessao-no-adonis) quem é a pessoa. O navegador devolve o cookie da sessão em cada página, sem ninguém pensar nisso.

> [!analogia] O carimbo na mão
>
> Na festa, você mostra o ingresso na entrada e ganha um carimbo na mão. Pode sair para tomar ar e voltar: basta mostrar a mão. O carimbo sai em algumas horas. E, na saída definitiva, você lava. Login é ganhar o carimbo. Logout é lavar.

```animacao
carimbo-na-mao-adonisjs
```

## Entrar e sair

O kit de páginas já traz este controller. São três linhas que importam:

```ts app/controllers/session_controller.ts
import User from '#models/user'
import { loginValidator } from '#validators/user'
import type { HttpContext } from '@adonisjs/core/http'

export default class SessionController {
  async create({ view }: HttpContext) {
    return view.render('pages/auth/login')
  }

  async store({ request, auth, response }: HttpContext) {
    const { email, password } = await request.validateUsing(loginValidator)
    const user = await User.verifyCredentials(email, password)

    await auth.use('web').login(user, !!request.input('lembrar'))
    return response.redirect().toIntended('/dashboard')
  }

  async destroy({ auth, response }: HttpContext) {
    await auth.use('web').logout()
    return response.redirect().toRoute('session.create')
  }
}
```

1. `verifyCredentials` confere a senha. Se estiver errada, lança um erro e a página volta com o aviso.
2. `login` põe o id na sessão e **troca o número** dela. Quem conhecia o número antigo fica de fora.
3. `toIntended` leva à página que a pessoa tentou abrir antes. Se não houver, vai para `/dashboard`.

As rotas também são do kit. O `guest` impede quem já entrou de ver a tela de login, e o `auth` protege o resto.

## Ver funcionando

```bash
curl -b pote.txt -o /dev/null -w '%{http_code} %{redirect_url}\n' \
  http://localhost:3333/dashboard

curl -c pote.txt -b pote.txt -o /dev/null -w '%{http_code} %{redirect_url}\n' \
  http://localhost:3333/login -d "_csrf=$CODIGO" -d lembrar=1 \
  -d email=bia@pousada.test -d password=so-para-treino

curl -b pote.txt -o /dev/null -w '%{http_code}\n' http://localhost:3333/dashboard
```

```text Barrada, entrou, passou
302 http://localhost:3333/login
302 http://localhost:3333/dashboard
200
```

Primeiro, o `/dashboard` mandou para o login. Depois da senha certa, voltou para lá. Por fim, 200.

## Quem está logado, na página

```html resources/views/partials/ola.edge
@if(auth.isAuthenticated)
  <p>Olá, {{ auth.user.fullName }}</p>
@else
  <a href="{{ urlFor('session.create') }}">Entrar</a>
@end
```

Isso funciona até em página aberta, porque o kit tenta reconhecer a pessoa em todo pedido.

## Lembrar de mim

A sessão do kit dura duas horas sem uso. Para a pessoa continuar logada por semanas, há um segundo cookie. São quatro passos:

1. Uma tabela `remember_me_tokens`, criada por [migration](/conceitos/migrations-no-adonis), com o dono, o hash e a validade.
2. No model: `static rememberMeTokens = DbRememberMeTokensProvider.forModel(User)`.
3. Em `config/auth.ts`: `useRememberMeTokens: true` e `rememberMeTokensAge: '30 days'`.
4. No login, o segundo argumento, como no código acima.

O código guardado no cookie é trocado a cada uso. Se alguém copiar um antigo, ele não serve mais.

> [!nao] Ação sensível pede a senha de novo
>
> Trocar o e-mail, apagar a conta, ver um cartão. Quem achou o computador aberto não deve conseguir.

> [!sim] Limite as tentativas
>
> O login é a porta que robôs mais testam. Ponha um [limite](/conceitos/limite-de-requisicoes-no-adonis) por e-mail e por IP antes de publicar.

> [!atencao] Sair de todos os aparelhos
>
> Com a sessão no próprio cookie, o servidor não tem uma lista para encerrar. Se você precisa do botão “sair de todos”, guarde as sessões no `database` ou no `redis`, que permitem ligar cada sessão a um usuário e apagar todas.
