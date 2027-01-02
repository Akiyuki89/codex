> [!definicao]
>
> **Rotação** é trocar uma senha de tempos em tempos, **sem pessoa no meio**. O [Secrets Manager](/conceitos/aws-secrets-manager) marca o dia, chama uma função que gera a senha nova, aplica no banco, testa e só depois a declara válida. Se um passo falha, a antiga continua valendo.

> [!analogia] A troca do turno da guarda
>
> O guarda novo chega **antes** de o antigo sair. Os dois ficam juntos no portão um minuto, o novo testa o rádio, e só então o antigo vai embora. Se o rádio não funciona, o antigo **fica**. O portão nunca está vazio, e quem passa nem percebe.

```animacao
troca-da-guarda-aws
```

## Por que trocar

Uma senha de três anos já passou por dezenas de mãos: gente que saiu, um notebook perdido, um registro antigo. A troca põe **prazo** em todas essas cópias. E tem um efeito melhor: depois de automática, trocar às pressas em um incidente vira um comando.

## Os três jeitos

```ramos
De quem é a senha?
RDS, Aurora, Redshift, DocumentDB (administrador) -> Rotação gerenciada. Liga e pronto
Parceiro da lista: MongoDB Atlas, Okta, GitLab, Twilio… -> Segredo externo gerenciado, sem Lambda
Usuário da aplicação no banco, ou outro sistema -> Uma Lambda sua, a partir de modelo da AWS
```

Os dois primeiros não têm custo à parte. Confira a lista antes de escrever código: ela cresceu muito em 2026.

## Os quatro passos

O Secrets Manager chama a mesma função **quatro** vezes, mudando o `Step`:

```py rotacao.py
import json, boto3
from banco import mudar_senha, conectar

sm = boto3.client("secretsmanager")

def ler(nome, etapa, versao=None):
    extra = {"VersionId": versao} if versao else {}
    return json.loads(sm.get_secret_value(SecretId=nome, VersionStage=etapa, **extra)["SecretString"])

def handler(event, context):
    nome, versao = event["SecretId"], event["ClientRequestToken"]
    match event["Step"]:
        case "createSecret":                     # 1. gera e guarda como pendente
            try:
                ler(nome, "AWSPENDING", versao)  # já criada em uma tentativa anterior
            except sm.exceptions.ResourceNotFoundException:
                nova = ler(nome, "AWSCURRENT")
                nova["usuario"] = {"loja_a": "loja_b", "loja_b": "loja_a"}[nova["usuario"]]
                nova["senha"] = sm.get_random_password(PasswordLength=32, ExcludePunctuation=True)["RandomPassword"]
                sm.put_secret_value(SecretId=nome, ClientRequestToken=versao,
                                    SecretString=json.dumps(nova), VersionStages=["AWSPENDING"])
        case "setSecret":                        # 2. aplica no banco
            nova = ler(nome, "AWSPENDING", versao)
            mudar_senha(nova["usuario"], nova["senha"])
        case "testSecret":                       # 3. entra com ela; erro aqui interrompe tudo
            conectar(**ler(nome, "AWSPENDING", versao))
        case "finishSecret":                     # 4. passa a valer
            versoes = sm.describe_secret(SecretId=nome)["VersionIdsToStages"]
            atual = next(v for v, e in versoes.items() if "AWSCURRENT" in e)
            if atual != versao:
                sm.update_secret_version_stage(SecretId=nome, VersionStage="AWSCURRENT",
                                               MoveToVersionId=versao, RemoveFromVersionId=atual)
```

Cada passo pode ser **repetido** sem estrago. É obrigatório: depois de uma falha, o Secrets Manager começa de novo do primeiro.

Aqui a função roda de verdade contra o [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) do Secrets Manager. O banco é um arquivo de mentira, com dois usuários:

```text saída
antes:          usuário loja_a
1ª troca:       usuário loja_b | programa com a senha guardada: entra
troca que falha: senha inválida para loja_a
continua valendo: loja_b | entra
```

Na segunda troca, sabotamos o banco. O teste do passo 3 pegou, a função parou, e a senha que vale continuou sendo a boa.

## Um usuário ou dois

Com **um** usuário, há um instante em que o banco já tem a senha nova e o programa ainda usa a velha. Quem guarda senha em memória vê erros por alguns minutos.

Com **dois alternados**, como no código, a troca mexe sempre no que está **parado**. Foi o que a saída mostrou: depois da primeira troca, o programa com a senha guardada ainda **entra**. É o que se recomenda em produção. Os dois usuários precisam das mesmas permissões, e a função usa um segredo de administrador para mudar o outro.

## Ligar

```bash trecho: rode na sua conta
aws secretsmanager rotate-secret --secret-id quitanda/producao/banco \
  --rotation-lambda-arn arn:aws:lambda:sa-east-1:123456789012:function:trocar-senha \
  --rotation-rules '{"ScheduleExpression": "cron(0 6 ? * TUE *)", "Duration": "2h"}'
```

A hora é em **UTC**: 6h é 3h da manhã em São Paulo. Este comando já faz a **primeira troca** na hora. O intervalo mínimo é de 4 horas.

Uma terça de madrugada é melhor do que um domingo: se algo quebrar, há gente na manhã seguinte.

## Onde trava

| Sintoma | Causa |
| --- | --- |
| A função estoura o tempo | Está em uma sub-rede sem caminho até o Secrets Manager. Falta [endpoint](/conceitos/interface-endpoints-na-aws) ou NAT |
| `AccessDenied` ao invocar | Falta a permissão para `secretsmanager.amazonaws.com` na Lambda |
| O banco recusa a senha | Caractere especial. Use `ExcludePunctuation` |
| Segredo "travado" com `AWSPENDING` | Uma tentativa falhou no meio. Corrija e rode `rotate-secret` de novo |
| Programa cai às terças | Lê a senha só ao ligar. Precisa renovar quando o banco recusar |

## De quanto em quanto tempo

Trinta dias é um ponto de partida comum. Sete, se tudo estiver bem automatizado. O que importa não é o número: é **nenhuma pessoa** conhecer a senha, e a troca funcionar no dia em que for urgente.

> [!nao] Chave de parceiro sem duas vagas
>
> Alguns serviços só dão **uma** chave por vez. Aí não há troca sem um instante de falha. Faça o programa tentar de novo com a chave nova, como explica [trocar segredos sem parar nada](/conceitos/trocar-segredos-sem-parar-nada).

> [!atencao] Alarme para a troca que falhou
>
> Uma rotação que falha **em silêncio** por seis meses é pior do que nenhuma, porque todos acham que está trocando. Crie uma regra do EventBridge para o evento `RotationFailed`, que vem do CloudTrail.
