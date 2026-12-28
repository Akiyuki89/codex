> [!definicao]
>
> **Autenticar** é descobrir **quem** está fazendo o pedido. No Adonis, isso é trabalho do pacote `@adonisjs/auth`, que já vem nos kits. A forma de reconhecer a pessoa se chama **guard**.

> [!analogia] O check-in do hotel
>
> Na chegada, você mostra o documento **uma vez**. Conferido, recebe um cartão. Daí em diante, ninguém pede o documento: o cartão basta. E ele abre o **seu** quarto, não o do vizinho. Mostrar o documento é autenticar. O que o cartão abre é autorizar, e isso é outro assunto.

```animacao
check-in-do-hotel-adonisjs
```

## Qual cartão entregar

| Guard | Como a pessoa prova quem é | Use em |
| --- | --- | --- |
| Sessão | Um cookie, que o navegador manda sozinho | Sites, Edge, Inertia |
| Token de acesso | Um código no cabeçalho `Authorization` | Celular, integração, linha de comando |
| Basic | Usuário e senha em **todo** pedido | Ferramenta interna, provisório |

A regra prática: se quem chama é um **navegador** no seu próprio site, sessão. Se é um **programa**, token. O kit de páginas vem com sessão. O kit de API vem com os dois.

Eles ficam em `config/auth.ts`, cada um com um nome, como `web` e `api`.

## A conferência da senha

O model `User` do kit usa uma mistura chamada `withAuthFinder`:

```ts app/models/user.ts
export default class User extends compose(UserSchema, withAuthFinder(hash)) {
  static accessTokens = DbAccessTokensProvider.forModel(User)
}
```

Ela dá duas coisas ao model. Antes de salvar, troca a senha por um **hash**, um embaralhado sem volta. E acrescenta o método que confere:

```ts rascunho.ts
import User from '#models/user'

const bia = await User.findByOrFail('email', 'bia@pousada.test')
console.log(bia.password.slice(0, 24) + '…')

const logada = await User.verifyCredentials('bia@pousada.test', 'so-para-treino')
console.log(logada.fullName)

for (const [email, senha] of [
  ['bia@pousada.test', 'errada'],
  ['ninguem@pousada.test', 'errada'],
]) {
  await User.verifyCredentials(email, senha).catch((erro) => console.log(erro.code))
}
```

```text Saída
$scrypt$n=16384,r=8,p=1$…
Bia Lima
E_INVALID_CREDENTIALS
E_INVALID_CREDENTIALS
```

Os dois erros são **iguais**, de propósito. Se um dissesse “e-mail não existe”, um curioso descobriria quem tem conta. O método também gasta o mesmo tempo nos dois casos, porque até o relógio poderia entregar a resposta.

> [!nao] Não faça na mão
>
> Buscar o usuário e comparar a senha com `===` falha em tudo isso ao mesmo tempo. Use sempre o `verifyCredentials`.

## Quem está logado

Marque a rota com o [middleware](/conceitos/middleware-do-adonis) `auth`, e use `ctx.auth`:

```ts start/routes.ts
import { middleware } from '#start/kernel'

router
  .get('/minha-conta', ({ auth }) => {
    const user = auth.getUserOrFail()
    return { nome: user.fullName }
  })
  .use(middleware.auth())

router.get('/inicio', ({ auth }) => {
  return { ola: auth.user?.fullName ?? 'visitante' }
})
```

```bash
curl http://localhost:3333/minha-conta
curl http://localhost:3333/inicio
```

```text Sem ninguém logado
{"errors":[{"message":"Unauthorized access"}]}
{"ola":"visitante"}
```

- Em rota **protegida**, use `getUserOrFail()`. Ele devolve o usuário, sem `?` nem `!`.
- Em rota **aberta**, `auth.user` pode ser vazio. O kit tenta reconhecer a pessoa em todo pedido, com o middleware `silent_auth`.

A resposta do 401 muda com o tipo de site: JSON na API, e um redirecionamento para `/login` nas páginas.

> [!sim] Comece pelo kit
>
> Cadastro, entrada e saída já vêm prontos e testados. Mude o visual e os campos.

> [!nao] Trocar a senha pela metade
>
> Ao mudar a senha, encerre as outras sessões e apague os tokens. Quem roubou a conta pode ainda estar dentro.

> [!atencao] Quer ser o “Entrar com” dos outros?
>
> O time do Adonis tem o pacote `@adonisjs/sesame`, um servidor OAuth 2.1, para outros sistemas entrarem com as contas do **seu**. É outro nível de cuidado. Para receber contas do Google ou do GitHub, veja [login social](/conceitos/login-social-no-adonis).
