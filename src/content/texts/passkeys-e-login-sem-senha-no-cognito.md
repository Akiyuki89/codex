> [!definicao]
>
> Com **passkey**, a pessoa entra com a digital, o rosto ou o PIN do aparelho, sem digitar senha. Com **código de uso único** (OTP), entra com um número recebido por e-mail ou SMS. O Cognito oferece os dois como **primeiro** passo do login, no lugar da senha.

> [!analogia] A chave que conhece a fechadura
>
> Imagine uma chave que só gira na **porta certa**. Alguém monta uma porta idêntica na rua ao lado, com a mesma cor e o mesmo número. Você se engana e tenta abrir. A chave **não gira**. Com a senha é o contrário: você fala a palavra em voz alta, e quem montou a porta falsa anota.

```animacao
chave-e-fechadura-aws
```

## Por que a passkey resiste ao site falso

O aparelho guarda uma chave privada **por site** e assina um desafio que inclui o **endereço** em que a pessoa está. Aqui está o miolo disso, rodando:

```js passkey.js
import { generateKeyPairSync, sign, verify, randomBytes } from "node:crypto"

const { publicKey, privateKey } = generateKeyPairSync("ec", { namedCurve: "P-256" })   // no aparelho
const noSite = publicKey                                                               // só a pública sai dali

const assinar = (desafio, origem) => {
  const dados = Buffer.from(JSON.stringify({ desafio, origem }))
  return { dados, assinatura: sign("sha256", dados, privateKey) }
}

const conferir = ({ dados, assinatura }, desafio) => {
  const d = JSON.parse(dados)
  if (!verify("sha256", dados, noSite, assinatura)) return "recusado: assinatura errada"
  if (d.origem !== "https://quitanda.com.br") return `recusado: assinado em ${d.origem}`
  if (d.desafio !== desafio) return "recusado: desafio velho"
  return "entrou"
}

const hoje = randomBytes(16).toString("hex"), ontem = randomBytes(16).toString("hex")
console.log("no site certo:     ", conferir(assinar(hoje, "https://quitanda.com.br"), hoje))
console.log("em um site falso:  ", conferir(assinar(hoje, "https://quitanda-promo.example"), hoje))
console.log("resposta guardada: ", conferir(assinar(ontem, "https://quitanda.com.br"), hoje))
```

```bash
node passkey.js
```

```text saída
no site certo:      entrou
em um site falso:   recusado: assinado em https://quitanda-promo.example
resposta guardada:  recusado: desafio velho
```

Quem escreve a `origem` é o **navegador**, e não a página. Na vida real é ainda melhor: em um endereço diferente, o aparelho nem oferece a passkey. O [artigo sobre o funcionamento interno](/conceitos/passkeys-por-dentro) entra nos detalhes.

E um vazamento do banco do site revela só chaves **públicas**, que não servem para entrar.

## Ligar no Cognito

São três ajustes. O primeiro é o que o user pool aceita como primeiro fator:

```bash
aws cognito-idp create-user-pool --pool-name quitanda --user-pool-tier ESSENTIALS --username-attributes email \
  --policies '{"SignInPolicy": {"AllowedFirstAuthFactors": ["PASSWORD", "WEB_AUTHN", "EMAIL_OTP"]}}' \
  --query 'UserPool.[UserPoolTier, Policies.SignInPolicy.AllowedFirstAuthFactors]'
```

```json saída
[
    "ESSENTIALS",
    [
        "PASSWORD",
        "WEB_AUTHN",
        "EMAIL_OTP"
    ]
]
```

`PASSWORD` precisa estar na lista. Os outros dois ajustes são o domínio da passkey e o fluxo no app client:

```bash trecho: rode na sua conta
aws cognito-idp set-user-pool-mfa-config --user-pool-id CODIGO_DO_USER_POOL \
  --web-authn-configuration RelyingPartyId=quitanda.com.br,UserVerification=required --mfa-configuration OFF

aws cognito-idp update-user-pool-client --user-pool-id CODIGO_DO_USER_POOL --client-id CODIGO_DO_APP \
  --explicit-auth-flows ALLOW_USER_AUTH ALLOW_REFRESH_TOKEN_AUTH
```

`USER_AUTH` é o fluxo em que o Cognito pergunta "como você quer entrar?" e oferece o que a pessoa tem cadastrado.

## O domínio é para sempre

O `RelyingPartyId` é o domínio preso à passkey. Trocar de `login.quitanda.com.br` para `quitanda.com.br` invalida **todas** as já cadastradas.

- Registre o domínio **mais alto** que é seu: `quitanda.com.br` vale também para `login.` e `app.`.
- Não use o endereço padrão `…amazoncognito.com` em produção. Ele não é seu, e a mudança futura custa todas as passkeys.
- Com domínio próprio na tela de login, a AWS exige que os dois combinem. Confira a regra atual antes de criar.

## Cadastrar a passkey

**A primeira vez**

```fluxo
Entrar | Com senha ou código por e-mail
Oferecer | "Quer entrar com a digital da próxima vez?"
Aparelho | Cria o par de chaves, pede a digital
Cognito | Guarda a chave pública
```

A pessoa precisa **já estar dentro**. Por isso, sempre há outro jeito de entrar na primeira vez. Cada conta aceita até 20 passkeys.

A hora de oferecer é logo depois de um login que deu certo, e não na tela de cadastro, onde cada passo extra perde gente.

## Passkey, código ou senha

| | Passkey | Código por e-mail | Senha |
| --- | --- | --- | --- |
| Site falso rouba? | Não | Sim, se for rápido | Sim |
| A pessoa esquece? | Não | Não | Toda hora |
| Custo por login | Nenhum à parte | Um e-mail | Nenhum à parte |
| Aparelho novo | Sincronizada pela Apple ou Google, na maioria | Funciona | Funciona |
| Plano | Essentials ou Plus | Essentials ou Plus | Todos |

## Com MFA

Uma passkey com verificação do usuário já são duas coisas: o **aparelho** e a **digital**. O user pool pode ser configurado para aceitá-la como segundo fator cumprido, com `MULTI_FACTOR_WITH_USER_VERIFICATION`. Sem esse ajuste, quem usa passkey em um user pool com MFA obrigatório encontra uma barreira.

## Quando não depender só dela

Computador de biblioteca, aparelho antigo, quem divide o celular com a família. Mantenha o código por e-mail como alternativa. E lembre: **a segurança da conta é a da porta mais fraca**. Passkey na frente e recuperação por SMS atrás ainda é uma conta protegida por SMS.

> [!nao] Meça a adoção
>
> Conte quantos logins usam passkey e quantos pedem recuperação de senha. O segundo número caindo é o ganho que se sente primeiro: menos atendimento.

> [!atencao] Teste no domínio de verdade
>
> Passkey exige HTTPS e um domínio que combine com o registrado. Funciona em `localhost` com `localhost` registrado, e falha no endereço de prévia da publicação, com a mensagem *The relying party ID is not a registrable domain suffix*.
