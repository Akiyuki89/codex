> [!definicao]
>
> Com a **autenticação por IAM**, não existe senha do banco para guardar, vazar ou trocar. A aplicação usa o [papel](/conceitos/papeis-para-ec2-ecs-e-lambda) que já tem, gera um **token** que vale **15 minutos** e o entrega no lugar da senha.

> [!analogia] O ingresso do cinema
>
> O cinema não dá uma chave para cada cliente. Vende um **ingresso** com nome e hora. Ele serve para **passar pela porta**, e só naquela sessão. Quem já entrou não é expulso quando o horário do ingresso passa. Achou um no chão no dia seguinte? É só papel.

```animacao
ingresso-do-cinema-aws
```

## As três partes

**Ligar uma vez, usar sempre**

```fluxo
No banco | ligue a opção e crie um usuário com o papel rds_iam
No IAM | permita que o papel da aplicação entre como esse usuário
No código | gere o token na hora de abrir a conexão
```

**1. No banco.** Ligue a opção e crie o usuário:

```bash ligar
aws rds modify-db-instance --db-instance-identifier quitanda-banco \
  --enable-iam-database-authentication --apply-immediately
```

```sql criar o usuário da aplicação
CREATE USER loja;
GRANT rds_iam TO loja;
GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA public TO loja;
```

`rds_iam` diz ao PostgreSQL: "não peça senha a este aqui, pergunte ao IAM". Dali em diante, a senha comum deixa de valer **para ele**. Não dê esse papel ao usuário administrador, ou você se tranca para fora no dia em que o IAM falhar.

**2. No IAM.** O recurso não é o nome do banco, é o **identificador interno** dele, que começa com `db-`:

```json politica.json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": "rds-db:connect",
    "Resource": "arn:aws:rds-db:sa-east-1:123456789012:dbuser:db-ABCDEFGHIJKL01234/loja"
  }]
}
```

Repare: `rds-db:connect`, e não `rds:connect`. E o último pedaço, `loja`, é o usuário **dentro** do banco. Para descobrir o identificador: `aws rds describe-db-instances --query 'DBInstances[].DbiResourceId'`.

**3. No código.** O token é feito aqui mesmo, sem ir à rede:

```bash
aws rds generate-db-auth-token --username loja --port 5432 \
  --hostname quitanda-banco.abc123.sa-east-1.rds.amazonaws.com
```

```text Os pedaços do token
quitanda-banco.abc123.sa-east-1.rds.amazonaws.com:5432/
Action=connect
DBUser=loja
X-Amz-Algorithm=AWS4-HMAC-SHA256
X-Amz-Credential=CHAVE%2F20270102%2Fsa-east-1%2Frds-db%2Faws4_request
X-Amz-Date=20270102T074811Z
X-Amz-Expires=900
X-Amz-SignedHeaders=host
X-Amz-Signature=33c2bd8c104e…
```

É um endereço **assinado**, no mesmo formato das [outras chamadas da AWS](/conceitos/assinatura-sigv4-passo-a-passo). `Expires=900` são os 900 segundos, ou 15 minutos. Não há segredo dentro, só a prova de quem assinou. Ele tem perto de 1 KB com credenciais de papel: confira se a sua ferramenta aceita senha desse tamanho.

## Em Python

```py banco.py
import boto3
import psycopg

ENDERECO = "quitanda-banco.abc123.sa-east-1.rds.amazonaws.com"
rds = boto3.client("rds")

def conectar():
    token = rds.generate_db_auth_token(DBHostname=ENDERECO, Port=5432, DBUsername="loja")
    return psycopg.connect(
        host=ENDERECO, dbname="quitanda", user="loja", password=token,
        sslmode="verify-full", sslrootcert="global-bundle.pem",
    )
```

O token é gerado **dentro** da função, a cada conexão nova. Quem gera uma vez, ao ligar o programa, tem um sistema que funciona por 15 minutos e depois falha só quando o pool precisa abrir mais uma. `global-bundle.pem` é o certificado da AWS, baixado da documentação.

Este trecho pede um RDS de verdade, e não foi executado aqui. O token acima, sim.

## Deu "PAM authentication failed"

```ramos
O que conferir primeiro?
Funcionou e parou depois de um tempo -> Token velho; gere a cada conexão
Nunca funcionou -> Política com rds: no lugar de rds-db:, ou o identificador errado
Só falha com nome próprio de DNS -> O token precisa do endereço original do RDS
Só falha em uma ferramenta -> Ela corta a senha comprida
```

## Os custos que não estão na fatura

O recurso é de graça, mas ocupa **de 300 MB a 1.000 MB** de memória no banco, segundo a documentação. Em uma `db.t4g.micro`, com 1 GB no total, não cabe bem. Há também o tempo de conferir o token em cada entrada: use um pool, e não uma conexão por consulta.

Por isso o casamento comum é com o [RDS Proxy](/conceitos/rds-proxy): a Lambda entra **no proxy** com o IAM, e ele mantém as conexões com o banco.

## Quando preferir a senha

| Situação | Melhor caminho |
|---|---|
| Aplicação na AWS, com papel | IAM |
| Gente da equipe que consulta o banco | IAM, com um usuário por pessoa |
| Programa antigo que só aceita senha fixa | [senha com troca automática](/conceitos/rotacao-automatica-de-senhas-na-aws) |
| Milhares de conexões novas por segundo | senha, ou proxy na frente |

> [!atencao] `Resource: "*"` no rds-db:connect
>
> Isso deixa o papel entrar como **qualquer usuário** com `rds_iam`, em qualquer banco da conta. A função que envia recibos ganharia o mesmo acesso da folha de pagamento. Escreva o banco e o usuário por extenso.
