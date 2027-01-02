> [!definicao]
>
> O contêiner imprime linhas de texto, e morre. Alguém precisa **recolher** essas linhas antes. No ECS, isso é configuração, e não código: o campo `logConfiguration` diz quem leva. O **awslogs** leva para o CloudWatch. O **FireLens** põe na tarefa um segundo contêiner, com o *Fluent Bit*, que escolhe o que vai para onde.

> [!analogia] A triagem da correspondência
>
> Todo papel que chega ao escritório podia ir para a mesa do diretor. Contas, propaganda, cartas de clientes, tudo na mesma pilha, e ele paga por cada envelope guardado. Uma pessoa na **triagem** muda isso: propaganda para o lixo, contas para o arquivo barato no porão, reclamação de cliente **para a mesa, agora**. A triagem também ocupa uma cadeira.

```animacao
triagem-de-cartas-aws
```

## O caminho curto

```json awslogs.json
{
  "logDriver": "awslogs",
  "options": {
    "awslogs-group": "/quitanda/api",
    "awslogs-region": "sa-east-1",
    "awslogs-stream-prefix": "api",
    "mode": "non-blocking",
    "max-buffer-size": "25m"
  }
}
```

O par final decide o que acontece se o CloudWatch engasgar. No modo `blocking`, o programa **para** de andar esperando a linha sair. No `non-blocking`, ele continua, e as linhas que não couberem nos 25 MB se perdem. Para uma loja, perder registro é melhor do que parar de vender. Para auditoria, não. Como o padrão já mudou com o tempo, escreva o modo na configuração.

Crie o grupo antes, **com prazo**. O padrão do CloudWatch é guardar para sempre:

```bash grupo.sh
aws logs create-log-group --log-group-name /quitanda/api
aws logs put-retention-policy --log-group-name /quitanda/api --retention-in-days 14
aws logs describe-log-groups --log-group-name-prefix /quitanda \
  --query 'logGroups[].[logGroupName,retentionInDays]' --output text
```

```text saída
/quitanda/api	14
```

Se o grupo não existe, a tarefa nem liga: `ResourceInitializationError: failed to validate logger args: … ResourceNotFoundException: The specified log group does not exist`.

## Quando isso fica caro

Receber um gigabyte no CloudWatch, em São Paulo, custa mais de **vinte vezes** o que custa guardar esse gigabyte por um mês no S3. Dez tarefas que escrevem 20 GB por dia:

```text Tudo para o CloudWatch
CloudWatch Logs, receber  600 GB  US$    540,00
CloudWatch Logs, guardar  280 GB  US$     11,42
-----------------------------------------------
Total do mês                      US$    551,42
```

```text Um décimo para o CloudWatch, tudo para o S3
CloudWatch Logs, receber          60 GB  US$     54,00
CloudWatch Logs, guardar          28 GB  US$      1,14
S3 Standard, guardar             600 GB  US$     24,30
Fargate, CPU (ARM)        730 vCPU-hora  US$     40,66
Fargate, memória (ARM)      730 GB-hora  US$      4,47
------------------------------------------------------
Total do mês                             US$    124,57
```

Preços de 1º de janeiro de 2027. A segunda conta inclui a CPU e a memória do coletor nas dez tarefas, e deixa de fora os pedidos de gravação no S3, que são poucos porque o coletor junta as linhas.

Antes do FireLens, tente o remédio grátis: **escrever menos**. Uma linha por pedido, com tudo o que interessa, e nada de `debug` em produção.

## FireLens

```json api.json
{
  "family": "quitanda-api",
  "taskRoleArn": "arn:aws:iam::123456789012:role/quitanda-api",
  "containerDefinitions": [
    {
      "name": "triagem",
      "image": "123456789012.dkr.ecr.sa-east-1.amazonaws.com/quitanda/triagem:1.0.0",
      "essential": false,
      "firelensConfiguration": {
        "type": "fluentbit",
        "options": { "config-file-type": "file", "config-file-value": "/quitanda.conf" }
      },
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": { "awslogs-group": "/quitanda/triagem", "awslogs-region": "sa-east-1", "awslogs-stream-prefix": "fb" }
      }
    },
    {
      "name": "api",
      "image": "123456789012.dkr.ecr.sa-east-1.amazonaws.com/quitanda/api:1.5.0",
      "essential": true,
      "logConfiguration": { "logDriver": "awsfirelens" }
    }
  ]
}
```

Os campos de rede, CPU e papel de execução ficaram de fora, para caber. A triagem tem o **próprio** registro, pelo caminho curto. Se ela quebrar, é ali que se descobre.

As regras ficam em um arquivo dentro da imagem da triagem, feita a partir da `aws-for-fluent-bit`. O `leitores.conf` vai junto e só declara um leitor chamado `json`:

```text quitanda.conf
[SERVICE]
    Parsers_File /leitores.conf
[FILTER]
    Name     parser
    Match    api-firelens-*
    Key_Name log
    Parser   json
    Reserve_Data On
[FILTER]
    Name    grep
    Match   api-firelens-*
    Exclude rota ^/saude$
[FILTER]
    Name    rewrite_tag
    Match   api-firelens-*
    Rule    $nivel ^(erro|aviso)$ urgente false
[OUTPUT]
    Name    cloudwatch_logs
    Match   urgente
    region  sa-east-1
    log_group_name /quitanda/erros
    log_stream_prefix api-
[OUTPUT]
    Name    s3
    Match   *
    region  sa-east-1
    bucket  quitanda-registros
    compression gzip
```

**O caminho de uma linha**

```fluxo
Programa | imprime um JSON na tela
Leitura | o texto vira campos: nivel, rota, ms
Corte | /saude é jogada fora
Separação | erro e aviso ganham outra etiqueta
Destinos | urgentes no CloudWatch, e tudo no S3
```

Estas regras foram escritas pela documentação do Fluent Bit, e não rodaram aqui. Erros vão para os **dois** lugares, porque o S3 aceita tudo (`Match *`). O efeito, refeito em Python:

```py triagem.py
import json
linhas = [
    {"nivel": "info", "rota": "/saude", "ms": 1},
    {"nivel": "info", "rota": "/pedidos", "ms": 48},
    {"nivel": "erro", "rota": "/pagar", "ms": 5003, "motivo": "tempo esgotado"},
    {"nivel": "info", "rota": "/saude", "ms": 1},
]
for linha in linhas:
    if linha["rota"] == "/saude": destino = "lixo"
    elif linha["nivel"] in ("erro", "aviso"): destino = "os dois"
    else: destino = "S3"
    print(f"{destino:<11}", json.dumps(linha, ensure_ascii=False))
```

O resultado:

```text saída
lixo        {"nivel": "info", "rota": "/saude", "ms": 1}
S3          {"nivel": "info", "rota": "/pedidos", "ms": 48}
os dois     {"nivel": "erro", "rota": "/pagar", "ms": 5003, "motivo": "tempo esgotado"}
lixo        {"nivel": "info", "rota": "/saude", "ms": 1}
```

No primeiro mês, não jogue nada fora: filtro errado descarta justamente a linha que faltava.

## Uma linha, um registro

```js erro.mjs
function pagar() { throw new Error("cartão recusado"); }

try { pagar(); } catch (erro) {
  console.log("--- impresso direto");
  console.log(erro.stack.split("\n").slice(0, 3).join("\n"));
  console.log("--- em JSON");
  console.log(JSON.stringify({ nivel: "erro", pedido: 812, motivo: erro.message,
    pilha: erro.stack.split("\n").length + " linhas" }));
}
```

```text Três registros soltos, ou um inteiro
--- impresso direto
Error: cartão recusado
    at pagar (erro.mjs:1:26)
    at (erro.mjs:3:7)
--- em JSON
{"nivel":"erro","pedido":812,"motivo":"cartão recusado","pilha":"6 linhas"}
```

Com várias tarefas escrevendo ao mesmo tempo, as linhas do primeiro formato se misturam com as de outros pedidos. O assunto está em [logs estruturados](/conceitos/logs-estruturados).

```ramos
Qual caminho?
Poucos gigabytes por mês -> awslogs, com prazo de 14 ou 30 dias
Muito volume, e pouca leitura -> FireLens, com o grosso no S3
Preciso de filtro antes de sair da tarefa, por causa de dados pessoais -> FireLens
```

> [!nao] O coletor pode cair
>
> Com `essential: true`, a queda da triagem derruba a tarefa inteira, e a loja junto. Com `false`, a loja continua e os registros param. Escolha com cuidado, e ponha um [alarme](/conceitos/alarmes-do-cloudwatch) para "não chegou nenhuma linha em dez minutos".

> [!atencao] Registro não é cofre
>
> O que entra ali é lido por muita gente e fica por meses. Não escreva senha, número de cartão nem documento. Filtrar na triagem é a segunda barreira, e a primeira é [não imprimir](/conceitos/segredos-fora-dos-logs).
