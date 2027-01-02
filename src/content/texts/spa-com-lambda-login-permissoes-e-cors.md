> [!definicao]
>
> **Login** responde quem é a pessoa. **Permissão** responde o que ela pode. Aqui, o Cognito cuida do primeiro, o API Gateway confere o crachá e a função decide o segundo.

> [!analogia] A pulseira da festa
>
> Na entrada, a pessoa mostra o documento **uma vez** e ganha uma pulseira com prazo. Dentro da festa, ninguém pede documento: olham a pulseira. A azul entra no salão; a dourada entra também na cozinha. Passou da meia-noite, a pulseira não vale mais.

```animacao
pulseira-da-festa-aws
```

## O caminho do crachá

**Entrar no painel**

```fluxo
O front percebe que não há crachá | manda a pessoa à tela do Cognito
Cognito pede e-mail e senha | a senha não passa pelo nosso código
Volta para /entrou com um código | vale uma vez, por poucos minutos
A biblioteca troca o código pelo crachá | e prova que foi ela quem começou
O crachá vai em cada chamada | cabeçalho Authorization
```

A prova do quarto passo é o **PKCE**. O navegador sorteia um segredo no começo e o mostra no fim. Quem roubar o código no meio do caminho não tem o segredo. Como funciona por dentro está em [PKCE](/conceitos/login-com-oauth-e-pkce-no-react-native).

```ts web/src/login.ts
import { UserManager, WebStorageStateStore, InMemoryWebStorage } from "oidc-client-ts";

const pessoas = new UserManager({
  authority: import.meta.env.VITE_LOGIN, // https://cognito-idp.sa-east-1.amazonaws.com/<PessoasId>
  client_id: import.meta.env.VITE_APLICATIVO,
  redirect_uri: `${location.origin}/entrou`,
  response_type: "code", // com PKCE: a biblioteca cuida disso
  scope: "openid email",
  userStore: new WebStorageStateStore({ store: new InMemoryWebStorage() }), // fechou a aba, sumiu
});

export async function crachaAtual() {
  const pessoa = await pessoas.getUser();
  if (!pessoa || pessoa.expired) { await pessoas.signinRedirect({ state: location.pathname }); throw new Error("indo para o login"); }
  return pessoa.access_token;
}

export async function terminarLogin() {
  const pessoa = await pessoas.signinRedirectCallback();
  history.replaceState(null, "", (pessoa.state as string) ?? "/");
}
```

O crachá mora **na memória da aba**. Se fosse para o `localStorage`, qualquer script estranho da página leria. O preço: abrir outra aba refaz o caminho. Como o Cognito lembra da pessoa, normalmente ela nem vê a tela de senha.

## O login no CDK

```ts infra/pilha.ts, as pessoas
// login
const pessoas = new cognito.UserPool(this, "Pessoas", {
  signInAliases: { email: true },
  selfSignUpEnabled: false, // a quitanda convida cada fornecedor
  passwordPolicy: { minLength: 12 },
  accountRecovery: cognito.AccountRecovery.EMAIL_ONLY,
});

pessoas.addGroup("Compradores", { groupName: "compradores" });

const entrada = pessoas.addDomain("Entrada", {
  cognitoDomain: { domainPrefix: "quitanda-painel" },
  managedLoginVersion: cognito.ManagedLoginVersion.NEWER_MANAGED_LOGIN,
});

const aplicativo = pessoas.addClient("Painel", {
  generateSecret: false, // o código roda no navegador: lá não existe segredo
  oAuth: {
    flows: { authorizationCodeGrant: true },
    scopes: [cognito.OAuthScope.OPENID, cognito.OAuthScope.EMAIL],
    callbackUrls: [`${endereco}/entrou`],
    logoutUrls: [endereco],
  },
  accessTokenValidity: Duration.minutes(60),
  refreshTokenValidity: Duration.days(7),
  preventUserExistenceErrors: true,
});
```

- **`selfSignUpEnabled: false`**: o Rui convida cada fornecedor. Painel de empresa não tem "crie sua conta".
- **`generateSecret: false`**: segredo dentro do navegador não é segredo.
- **Um endereço de volta, completo**: aceitar qualquer um permitiria mandar o código para outro site.

Para o Rui, que vê o preço de todos, vale exigir [um segundo fator](/conceitos/login-social-e-mfa-no-cognito).

## Quem confere o quê

| Conferência | Quem faz | Resposta |
|---|---|---|
| Tem crachá? Assinatura, prazo e aplicativo certos? | API Gateway | 401 |
| É do grupo de compradores? | a função | 403 |
| A oferta é desta pessoa? | a chave da busca | 404 |

Um crachá vencido nem chega à função. Você não paga por ela, e não há como esquecer a conferência em uma rota: o teste da infraestrutura garante que **toda** rota exige login.

O grupo vem dentro do crachá. Tirar alguém do grupo só vale quando o crachá vencer, em até 60 minutos. Para cortar na hora uma pessoa demitida, desative o usuário **e** encurte esse prazo.

Os testes cobrem os casos que doem:

```text saída
✔ quem oferece é quem está no token, e não quem o corpo diz
✔ recusa quantidade negativa e corpo vazio
✔ ninguém cancela a oferta de outro
✔ só compradores veem as ofertas do dia, da mais barata para a mais cara
```

## Por que não há CORS aqui

**CORS** é a regra do navegador que impede a página de um endereço ler a resposta de **outro**. A maioria dos projetos tem `painel.exemplo` e `api.exemplo`, e precisa autorizar um no outro.

Aqui, o CloudFront atende os dois no **mesmo endereço**. O front chama `/api/ofertas`, sem domínio. Para o navegador, não há outro site. Somem a configuração e a chamada extra de conferência antes de cada pedido.

Se um dia a API precisar atender outro domínio:

```ts quando houver outro domínio
new HttpApi(this, "Api", {
  corsPreflight: {
    allowOrigins: ["https://parceiro.example"], // a lista, nunca "*"
    allowMethods: [CorsHttpMethod.GET],
    allowHeaders: ["authorization"],
    maxAge: Duration.hours(1),
  },
});
```

Os erros clássicos e como ler cada um estão em [CORS com S3, CloudFront e API Gateway](/conceitos/cors-com-s3-cloudfront-e-api-gateway).

A seguir, [testes, publicação e custo](/conceitos/spa-com-lambda-testes-publicacao-e-custo-por-mes).

> [!atencao] Esconder o botão e achar que protegeu
>
> O front não mostra o menu "Compras" a quem é fornecedor. Isso é **gentileza**, e não segurança: a pessoa pode chamar `/api/dias/…` pelo terminal. A trava que vale é a da função. Teste sempre a API sem passar pela tela.
