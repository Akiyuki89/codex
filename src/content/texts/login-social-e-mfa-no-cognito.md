> [!definicao]
>
> **Login social** é entrar com uma conta que a pessoa já tem: Google, Apple, Facebook. **MFA** é pedir uma **segunda prova** além da senha. No Cognito, os dois se ligam no user pool, e a sua API não percebe a diferença: recebe os mesmos tokens de sempre.

> [!analogia] O fiado com fiador
>
> Cliente novo quer comprar fiado. Se o **padeiro**, que todos conhecem, diz "pode confiar, é meu vizinho", a Jandira aceita: é o login social. Se ele chega só com a palavra (a senha), ela pede mais uma coisa: o **bilhete do dia**, que só a pessoa certa tem no bolso.

```animacao
fiado-com-fiador-aws
```

## Como o login social funciona

**Entrar com o Google**

```fluxo
Site | Manda a pessoa para a tela do Cognito
Cognito | Manda para o Google
Google | Confere e devolve um código
Cognito | Troca o código, cria ou acha a ficha
Site | Recebe os tokens do Cognito, e não os do Google
```

Os passos são os do [OAuth 2](/conceitos/oauth-2-passo-a-passo). A vantagem de ter o Cognito no meio: a API valida **um** emissor, mesmo que amanhã entre a Apple.

```hcl google.tf
resource "aws_cognito_user_pool" "clientes" {
  name                     = "quitanda"
  username_attributes      = ["email"]
  auto_verified_attributes = ["email"]
  mfa_configuration        = "OPTIONAL"

  software_token_mfa_configuration {
    enabled = true
  }
}

resource "aws_cognito_identity_provider" "google" {
  user_pool_id  = aws_cognito_user_pool.clientes.id
  provider_name = "Google"
  provider_type = "Google"

  provider_details = {
    client_id        = var.google_id
    client_secret    = var.google_segredo
    authorize_scopes = "openid email profile"
  }
  attribute_mapping = {
    email          = "email"
    email_verified = "email_verified"
    name           = "name"
  }
}

variable "google_id" { type = string }
variable "google_segredo" {
  type      = string
  sensitive = true
}
```

```text terraform validate
Success! The configuration is valid.
```

O segredo do Google fica no [estado do Terraform](/conceitos/segredos-no-state). Trate o arquivo de estado como segredo também.

## O problema das duas contas

A Rute criou conta com senha em março. Em julho, clica em "Entrar com Google", com o **mesmo e-mail**. O Cognito cria uma **segunda ficha**, e os pedidos dela "somem".

A solução é **ligar** as duas identidades, com `admin-link-provider-for-user`, em geral dentro do [gatilho](/conceitos/personalizar-o-cognito-com-gatilhos) de pré-cadastro. A ordem da conferência é o que protege:

1. Já existe ficha com esse e-mail, e o e-mail dela foi **confirmado**?
2. O provedor novo diz `email_verified: true`?
3. Só com os dois "sim", ligue.

Ligar sem conferir permite que alguém cadastre o e-mail da Rute em um provedor relaxado e entre na conta dela.

## O segundo fator

| Tipo | Custo | Contra quem protege |
| --- | --- | --- |
| [Passkey](/conceitos/passkeys-e-login-sem-senha-no-cognito) | Nenhum à parte | Senha vazada **e** site falso |
| Aplicativo de código (TOTP) | Nenhum à parte | Senha vazada |
| E-mail | Envio pelo SES | Senha vazada, se o e-mail não caiu junto |
| SMS | Por mensagem | Senha vazada, menos troca de chip |

O SMS é o que sai caro e o que mais falha: atraso, roubo de linha e [robôs que pedem milhares de códigos](/conceitos/robos-cadastro-falso-e-roubo-de-conta-na-aws).

## O código de seis números, por dentro

O aplicativo e o Cognito dividem um segredo. A cada 30 segundos, os dois fazem a mesma conta e chegam ao mesmo número:

```py codigo.py
import hmac, hashlib, struct

def codigo(segredo: bytes, instante: int) -> str:
    passo = struct.pack(">Q", instante // 30)
    resumo = hmac.new(segredo, passo, hashlib.sha1).digest()
    onde = resumo[-1] & 15
    return f"{(struct.unpack('>I', resumo[onde:onde + 4])[0] & 0x7FFFFFFF) % 1_000_000:06}"

segredo = b"12345678901234567890"       # o segredo de exemplo da norma, a RFC 6238
for instante in (59, 60, 89, 90):
    print(f"{instante:>3} s  {codigo(segredo, instante)}")
```

```bash
python3 codigo.py
```

```text saída
 59 s  287082
 60 s  359152
 89 s  359152
 90 s  969429
```

De 60 a 89 segundos, o número é o mesmo. Nenhuma internet foi usada: só o **relógio**. Por isso, celular com a hora errada gera código inválido.

## O que o site recebe

Com o aplicativo ligado, a senha certa deixa de bastar. Em vez de tokens, vem um **desafio**:

```bash
aws cognito-idp initiate-auth --auth-flow USER_PASSWORD_AUTH --client-id $(cat .cliente) \
  --auth-parameters USERNAME=rute@exemplo.com.br,PASSWORD=feira-de-sabado-7 --query '[ChallengeName, AuthenticationResult]'
```

```json saída
[
    "SOFTWARE_TOKEN_MFA",
    null
]
```

O site pede o código e o envia com `respond-to-auth-challenge`, junto com a `Session` recebida. Uma tela que espera tokens e recebe um desafio mostra "erro ao entrar" para quem fez tudo certo. Trate os desafios desde a primeira versão.

## Obrigatório ou opcional

```ramos
Quem usa o site?
Equipe, lojistas, quem mexe em dinheiro -> Obrigatório
Clientes comuns -> Opcional, com convite depois da compra
Querem só pedir em situação estranha -> Plano Plus, autenticação adaptativa
```

A autenticação adaptativa dá nota de risco a cada login (aparelho novo, país diferente) e pede o segundo fator só acima de um nível.

## O que o MFA não cobre

Quem entra pelo Google **não** passa pelo MFA do Cognito. Vale o que a pessoa configurou no Google. Se a regra da empresa é "todos com segundo fator", bloqueie o login social para esses usuários, ou aceite a garantia do outro lado.

> [!nao] Recuperação
>
> O ponto fraco do MFA é "perdi o celular". Decida antes: códigos de reserva, segunda passkey ou atendimento com conferência de identidade. Atendimento que zera o MFA por telefone desfaz a proteção.

> [!atencao] O endereço de retorno é exato
>
> No Google, a URL é a do **Cognito**, terminada em `/oauth2/idpresponse`, e não a do site. O erro `redirect_uri_mismatch` é quase sempre isso, ou uma barra a mais no fim.
