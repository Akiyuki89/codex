> [!definicao]
>
> O **Amazon Cognito** cuida de cadastro e login de **clientes**. O **user pool** é a lista deles: e-mail, senha embaralhada, telefone, grupos. Ele confirma o e-mail, recupera a senha, bloqueia tentativas e, no fim, entrega **tokens** que o seu sistema aceita.

> [!analogia] A secretaria do clube
>
> O clube tem uma **secretaria**. Ela confere os documentos, guarda a ficha, faz a carteirinha e refaz quando some. A piscina e o restaurante não guardam ficha de ninguém: olham a **carteirinha**. Se cada um tivesse a própria lista, seriam três listas para vazar.

```animacao
secretaria-do-clube-aws
```

## Por que não fazer em casa

Uma tabela de usuários com senha parece trabalho de uma tarde. Depois vêm a confirmação de e-mail, a troca de senha, o segundo fator, o limite de tentativas, o login com o Google e a [senha guardada do jeito certo](/conceitos/hash-sal-e-senhas). Cada um é um lugar para errar com a senha dos outros.

## As três peças

```arvore
user-pool-quitanda
├── usuarios  # a ficha de cada cliente
├── grupos  # assinantes, atacado
└── app-clients  # quem pode usar: o site, o aplicativo
```

O **app client** é o crachá do programa. Um para o site, outro para o aplicativo, cada um com os seus prazos. Programas que rodam no navegador usam um **sem segredo**, porque ali nada é secreto.

## Cadastrar

Com o user pool criado, o site pede o cadastro. Primeiro, com uma senha curta; depois, com uma boa:

```bash cadastrar.sh
CLIENTE=$(cat .cliente)          # o código do app client
aws cognito-idp sign-up --client-id $CLIENTE --username rute@exemplo.com.br --password feira7
aws cognito-idp sign-up --client-id $CLIENTE --username rute@exemplo.com.br --password feira-de-sabado-7 \
  --user-attributes Name=name,Value=Rute --query UserConfirmed
aws cognito-idp initiate-auth --auth-flow USER_PASSWORD_AUTH --client-id $CLIENTE \
  --auth-parameters USERNAME=rute@exemplo.com.br,PASSWORD=feira-de-sabado-7
```

```text saída
aws: [ERROR]: An error occurred (InvalidPasswordException) when calling the SignUp operation
false
aws: [ERROR]: An error occurred (UserNotConfirmedException) when calling the InitiateAuth operation: User is not confirmed.
```

Recusou a senha fraca, aceitou o cadastro com `false` em "confirmado" e **não deixou entrar**. Falta o código que chegou por e-mail, que se confirma com `confirm-sign-up`. A resposta vem do [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack). Na AWS, a primeira linha continua dizendo **qual** regra a senha quebrou, como *Password not long enough*.

## Entrar

Depois de confirmada, a Rute recebe três tokens:

```py ver.py
import base64, json

tokens = json.load(open("tokens.json"))
for nome in ("IdToken", "AccessToken"):
    meio = tokens[nome].split(".")[1]
    dados = json.loads(base64.urlsafe_b64decode(meio + "=="))
    print(nome, {c: dados[c] for c in ("token_use", "email", "scope") if c in dados},
          "vale", (dados["exp"] - dados["iat"]) // 60, "min")
print("RefreshToken: serve só para pedir outros dois")
```

O resultado:

```text saída
IdToken {'token_use': 'id', 'email': 'rute@exemplo.com.br'} vale 60 min
AccessToken {'token_use': 'access', 'scope': 'aws.cognito.signin.user.admin'} vale 60 min
RefreshToken: serve só para pedir outros dois
```

| Token | Para quê | Vida padrão |
| --- | --- | --- |
| **ID** | Contar ao **site** quem é a pessoa | 1 hora |
| **Access** | Apresentar à **API** | 1 hora |
| **Refresh** | Buscar novos sem digitar a senha | 30 dias |

Mandar o de identidade para a API é um erro comum, e [há um artigo sobre a conferência](/conceitos/validar-o-token-na-api-no-cognito).

## A tela de login

Há dois caminhos. No *managed login*, a AWS hospeda a página, com a sua marca e o seu domínio. Ou você faz a tela e chama a API, como acima.

Comece pela hospedada. Login social, segundo fator e passkey já vêm nela, e a senha **nunca passa pelo seu código**.

## Quanto custa

Cobra-se por **usuário ativo no mês** (MAU): quem entrou ou renovou o token ao menos uma vez. Preços de São Paulo em janeiro de 2027, que mudam:

| Plano | Por usuário ativo | Grátis por mês | O que acrescenta |
| --- | --- | --- | --- |
| Lite | US$ 0,0055 | 10.000 | Senha, login social, MFA por aplicativo ou SMS |
| **Essentials** (padrão) | US$ 0,015 | 10.000 | Passkey, código por e-mail, rotação do refresh token |
| Plus | US$ 0,02 | Nenhum | Detecção de senha vazada e de risco |

Com 25.000 ativos, o Essentials cobra 15.000 deles: US$ 225 por mês. O Lite sairia por US$ 82,50. Quem entra por SAML ou OIDC de uma empresa segue outra tabela, com só 50 grátis.

## O que não muda depois

- Entrar por **e-mail, telefone ou nome de usuário**.
- Quais atributos são **obrigatórios**.

Errou? É criar outro user pool e migrar. E **as senhas não saem**: o Cognito não as exporta. A migração se faz aos poucos, com um [gatilho](/conceitos/personalizar-o-cognito-com-gatilhos), ou pedindo senha nova.

## Quando não usar

- Para **funcionários** entrarem na AWS: [Identity Center](/conceitos/um-login-para-todas-as-contas-no-identity-center).
- Se trocar de nuvem é provável: um provedor independente evita a migração das senhas.
- Para guardar o perfil rico do cliente. Endereço, pedidos e preferências moram no seu banco, ligados pelo `sub`, o código que nunca muda.

> [!nao] E-mails
>
> O envio padrão do Cognito é para testes, com poucas dezenas de mensagens por dia. Antes de abrir o site, ligue o [SES](/conceitos/enviar-o-primeiro-e-mail-no-ses).

> [!atencao] Não conte quem tem conta
>
> Responder "usuário não existe" ajuda quem testa listas de e-mail. Ligue `PreventUserExistenceErrors` no app client: as duas situações passam a responder *Incorrect username or password*.
