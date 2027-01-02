> [!definicao]
>
> Um **gatilho** do Cognito é uma [função Lambda](/conceitos/aws-lambda) chamada em um ponto fixo do cadastro ou do login. Ela recebe o que está acontecendo, pode **recusar**, **completar** ou **mudar**, e devolve o evento para o Cognito continuar.

> [!analogia] A confeiteira no meio da esteira
>
> A fábrica de bolos tem uma esteira pronta: massa, forno, embalagem. Entre o forno e a embalagem, a Ana pediu **um lugar para ela**. Ali escreve o nome no bolo, ou tira o que saiu torto. A esteira espera. Se ela sair para atender o telefone, a **fábrica inteira** para.

```animacao
confeiteira-na-esteira-aws
```

## Os pontos da esteira

**Do cadastro ao token**

```fluxo
Pré-cadastro | Aceitar, recusar ou confirmar direto
Mensagem | Trocar o texto do e-mail
Pós-confirmação | Criar a ficha no seu banco
Pré-autenticação | Barrar quem não pode entrar agora
Pré-geração do token | Acrescentar ou tirar informações
```

Há ainda os de **desafio personalizado**, para um segundo fator só seu, e o de **migração de usuário**, mais adiante.

## Um arquivo, três gatilhos

O mesmo formato de evento chega em todos. O campo `triggerSource` diz qual é:

```py gatilhos.py
DESCARTAVEIS = {"mailinator.com", "exemplo-descartavel.com"}

def handler(event, context):
    dados, resposta = event["request"]["userAttributes"], event["response"]

    match event["triggerSource"].split("_")[0]:
        case "PreSignUp":
            dominio = dados["email"].rpartition("@")[2].lower()
            if dominio in DESCARTAVEIS:
                raise ValueError("Use um e-mail permanente.")
        case "PostConfirmation":
            criar_ficha(dados["sub"], dados["email"])
        case "TokenGeneration":
            plano = buscar_plano(dados["sub"])
            resposta["claimsAndScopeOverrideDetails"] = {
                "accessTokenGeneration": {"claimsToAddOrOverride": {"plano": plano}}}
    return event

def criar_ficha(sub, email):
    print(f"ficha criada para {sub}")     # de verdade: gravação que pode repetir sem dano

def buscar_plano(sub):
    return "assinante"
```

Com eventos de exemplo no formato que a AWS envia:

```text saída
cadastro bom           segue
e-mail descartável     recusado: Use um e-mail permanente.
ficha criada para 59f1
conta confirmada       segue
na hora do token       {'claimsAndScopeOverrideDetails': {'accessTokenGeneration': {'claimsToAddOrOverride': {'plano': 'assinante'}}}}
```

Na tela da pessoa, a recusa chega como `UserLambdaValidationException: PreSignUp failed with error Use um e-mail permanente.` A mensagem do seu erro **aparece para o cliente**. Nunca ponha ali detalhe interno.

## Informação a mais no token

O gatilho de geração tem versões. A **V1** mexe só no ID token. Para o **access token**, que é o que a API recebe, precisa da **V2**, no plano Essentials ou Plus. A V3 alcança também os tokens de máquina para máquina.

Ponha no token só o que é **pequeno, muda pouco e não é segredo**: plano, loja, idioma. Ele viaja em toda requisição, qualquer um o lê, e uma mudança só vale na **próxima** renovação. Cancelou a assinatura? O token antigo ainda diz `assinante` até vencer.

## Migrar usuários sem pedir senha nova

O gatilho de **migração** roda quando alguém tenta entrar e **não existe** no user pool:

**Um por um, no próprio login**

```fluxo
Rute entra | O Cognito não a conhece
Gatilho | Confere e-mail e senha no sistema antigo
Certo | Devolve os dados, e o Cognito cria a ficha
Próxima vez | Já está em casa
```

Em algumas semanas, os ativos passaram sozinhos. Aos que restarem, mande um pedido de senha nova. Esse gatilho recebe a **senha aberta**: não a registre em log, nem por um minuto, e apague a função quando terminar.

## As regras da casa

- **5 segundos**. Passou disso, o Cognito desiste e tenta de novo, três vezes ao todo. Não chame três APIs em fila.
- **Erro é porta fechada.** Uma exceção no gatilho do token impede **todos** de entrar. Informação opcional? Trate o erro e siga sem ela.
- **Pode repetir.** O pós-confirmação precisa aguentar ser chamado duas vezes: use gravação condicional ou `ON CONFLICT`.
- **Devolva o evento inteiro.** Esquecer o `return event` dá *Unrecognizable lambda output*, o erro mais pesquisado do assunto.
- **Permissão.** O Cognito precisa poder invocar a função, com `SourceArn` do user pool. O console cria isso; o Terraform, só se você escrever `aws_lambda_permission`.

## Custo

Paga-se a Lambda. Com o gatilho do token rodando a cada login e renovação, 100.000 usuários com renovação de hora em hora geram milhões de execuções por mês. Ainda são poucos dólares, mas conte antes de encurtar o token para 5 minutos.

## Quando não usar

- **Trabalho demorado** (boas-vindas, importar dados): publique em uma fila e devolva logo.
- **Regra de acesso**: pertence à API. No token, ela envelhece.
- **Texto do e-mail**: se só muda a frase, o modelo do próprio user pool resolve.

> [!nao] O que roda em cada entrada
>
> O pós-confirmação também é chamado na recuperação de senha, com outro `triggerSource`. Sem olhar o nome completo, o cliente ganha um segundo cupom de boas-vindas a cada senha esquecida.

> [!atencao] Um alarme para os gatilhos
>
> Erro na Lambda de token é **login fora do ar**, e a página inicial continua bonita. Crie um alarme no CloudWatch para a métrica `Errors` dessas funções, com aviso imediato.
