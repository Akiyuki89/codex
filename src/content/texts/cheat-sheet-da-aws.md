> [!definicao]
>
> Esta página junta o que mais se consulta no dia a dia: **que serviço usar**, **quanto cabe**, **como se escreve o endereço** e **o que digitar** quando algo quebra. Limites e preços são de janeiro de 2027.

> [!analogia] O papel na porta da geladeira
>
> A Jandira sabe cozinhar. Mesmo assim, na porta da geladeira há um papel: tempo do ovo, medida do arroz, telefone do gás. Não é o livro de receitas. É o que ela não quer **procurar com a panela no fogo**.

## Que serviço?

| Preciso de | Use | Repense se |
|---|---|---|
| Site com arquivos prontos | [S3 e CloudFront](/conceitos/site-estatico-com-s3-e-cloudfront) | a página é montada no servidor |
| Programa sempre ligado | [ECS com Fargate](/conceitos/containers-sem-servidor-aws-fargate) | há horas inteiras sem uso |
| Programa que roda às vezes | [Lambda](/conceitos/gatilhos-da-lambda) | passa de 30 minutos |
| Controle total da máquina | [EC2](/conceitos/criar-a-primeira-instancia-no-ec2) | ninguém quer cuidar dela |
| Dados que se cruzam | [RDS](/conceitos/criar-um-banco-gerenciado-no-rds) ou [Aurora](/conceitos/como-o-aurora-guarda-os-dados) | as perguntas são poucas e fixas |
| Busca por chave, em qualquer volume | [DynamoDB](/conceitos/tabelas-itens-e-chaves-no-dynamodb) | cada relatório é uma pergunta nova |
| Resposta repetida mais rápida | [ElastiCache](/conceitos/padroes-de-cache-no-elasticache) | a consulta lenta tem conserto |
| Guardar arquivo | [S3](/conceitos/o-primeiro-arquivo-no-s3) | vários servidores precisam de uma pasta: [EFS](/conceitos/efs-um-disco-para-varios-servidores) |
| Deixar trabalho para depois | [SQS](/conceitos/filas-standard-e-fifo-no-sqs) | |
| Avisar vários sistemas | [SNS](/conceitos/topicos-e-assinaturas-no-sns) ou [EventBridge](/conceitos/event-bus-e-regras-no-eventbridge) | só existe um ouvinte |
| Passos que podem falhar | [Step Functions](/conceitos/desenhar-um-fluxo-de-estados-no-step-functions) | são dois passos |
| Hora marcada | [EventBridge Scheduler](/conceitos/scheduler-tarefas-com-hora-marcada-no-eventbridge) | |
| SQL sobre arquivos | [Athena](/conceitos/sql-direto-no-s3) | é uma tela com muitos acessos |
| Login de clientes | [Cognito](/conceitos/user-pools-cadastro-e-login-no-cognito) | são funcionários: [Identity Center](/conceitos/um-login-para-todas-as-contas-no-identity-center) |
| Guardar senha de sistema | [Secrets Manager](/conceitos/secrets-manager-ou-parameter-store) | dá para usar um papel, sem senha |

## Três desenhos que resolvem quase tudo

```arvore
projetos/
├── tres-camadas/ # balanceador, ECS, PostgreSQL: sistema com relatórios
├── serverless/ # API Gateway, Lambda, DynamoDB: uso irregular
└── eventos/ # EventBridge, fila, S3: um fato, vários ouvintes
```

Os três estão construídos aqui: [camadas](/conceitos/tres-camadas-na-aws-o-desenho), [serverless](/conceitos/api-serverless-na-aws-o-desenho) e [eventos](/conceitos/eventos-na-aws-o-desenho).

## Números de bolso

| Onde | Limite |
|---|---|
| Lambda | 30 min, 10 GB de memória, 6 MB por chamada síncrona, 1 MB na assíncrona |
| Lambda, conta inteira | 1.000 ao mesmo tempo por região; conta nova começa com menos |
| API Gateway HTTP | espera 30 s pela resposta |
| DynamoDB | 400 KB por item, 1 MB por consulta |
| S3 | 50 TB por objeto |
| SQS | 1 MB por mensagem, guarda até 14 dias |
| Step Functions | 256 KB entre um passo e outro |
| Sub-rede | a AWS reserva 5 endereços em cada uma |
| Chave temporária do banco pelo IAM | 15 min para entrar |

## Como se escreve cada endereço

| Coisa | Forma |
|---|---|
| [ARN](/conceitos/arn-o-endereco-de-cada-recurso-na-aws) | `arn:aws:sqs:sa-east-1:123456789012:pedidos` |
| ARN do S3 (sem conta nem região) | `arn:aws:s3:::quitanda-fotos/*` |
| Imagem no ECR | `123456789012.dkr.ecr.sa-east-1.amazonaws.com/painel:1.0.0` |
| API HTTP | `https://a1b2c3.execute-api.sa-east-1.amazonaws.com` |
| Fila | `https://sqs.sa-east-1.amazonaws.com/123456789012/pedidos` |
| Emissor do Cognito | `https://cognito-idp.sa-east-1.amazonaws.com/sa-east-1_EXEMPLO` |

O `/*` no fim do ARN do S3 são **os arquivos**. Sem ele, é o balde. Listar pede um, e ler pede o outro.

## Quem sou eu, e onde estou?

```bash os dois primeiros comandos de qualquer problema
aws sts get-caller-identity --query Arn --output text
aws configure list
```

A região errada é a causa número um de "sumiu tudo".

## Comandos que salvam o dia

```bash
aws login                                                        # entra pelo navegador
aws logs tail /aws/lambda/clube-api --follow --since 10m         # o log, ao vivo
aws logs tail /quitanda/painel --since 1h --filter-pattern ERROR
aws ecs describe-services --cluster painel --services painel --query 'services[0].events[:5].message'
aws ecs execute-command --cluster painel --task $TAREFA --container painel --interactive --command sh   # com o ECS Exec ligado
aws ecs update-service --cluster painel --service painel --force-new-deployment
aws ssm start-session --target $INSTANCIA                        # entra na máquina, sem porta 22
aws s3 sync ./dist s3://quitanda-site --delete --dryrun          # mostra antes de fazer
aws cloudfront create-invalidation --distribution-id $D --paths '/index.html'
aws sqs start-message-move-task --source-arn $FILA_DE_MORTOS     # devolve os mortos à fila
aws cloudtrail lookup-events --lookup-attributes AttributeKey=EventName,AttributeValue=DeleteBucket
```

Para achar o resto: `aws <serviço> help`. Para testar sem fazer, no EC2: `--dry-run`. No S3 é `--dryrun`, junto.

## O erro diz onde olhar

| Na tela | Primeira suspeita |
|---|---|
| `AccessDenied` | [o papel, a política do recurso, ou uma SCP](/conceitos/accessdenied-achar-a-permissao-que-falta-na-aws) |
| `ExpiredToken` | a credencial venceu: entre de novo |
| `ThrottlingException` | pedidos demais: [espere e tente, com intervalo crescente](/conceitos/throttling-e-limite-estourado-na-aws) |
| A conexão fica muda e estoura o tempo | [security group ou rota](/conceitos/descobrir-por-que-nao-conecta-reachability-analyzer-na-aws) |
| A conexão é recusada na hora | a rede chegou; o programa não está ouvindo |
| [502](/conceitos/502-503-e-504-no-balanceador-na-aws) | o programa caiu ou respondeu torto |
| 503 | nenhum destino saudável |
| 504 | o programa demorou demais |
| [A task sobe e morre](/conceitos/ecs-a-task-sobe-e-morre) | `stoppedReason`, antes que suma da lista |

## O que cobra parado

```text um mês ligado, sem ninguém usar
um NAT Gateway                       730 horas  US$     67,89
um balanceador                       730 horas  US$     24,82
um endereço IPv4 público             730 horas  US$      3,65
um banco pequeno                     730 horas  US$     24,82
um interface endpoint, em uma zona   730 horas  US$     15,33
um disco de 100 GB esquecido            100 GB  US$     15,20
Secrets Manager, segredos           1 segredos  US$      0,40
KMS, chave própria                    1 chaves  US$      1,00
-------------------------------------------------------------
Total do mês                                    US$    153,11
```

São preços de São Paulo. Já S3 vazio, Lambda sem chamadas, fila parada e DynamoDB sob demanda sem dados custam zero ou quase. Ligue o [aviso de orçamento](/conceitos/alertas-de-custo-com-aws-budgets) antes de criar a primeira coisa.

## Dez regras curtas

1. Ninguém usa o usuário root. Ele fica com MFA, no cofre.
2. Programa usa **papel**, e não chave.
3. Banco em sub-rede privada, sem exceção.
4. Security group aponta para security group.
5. Tudo em código. Clique só para olhar.
6. Duas zonas para o que não pode parar.
7. Backup só existe depois da primeira restauração.
8. Toda fila tem fila de mortos, e toda fila de mortos tem alarme.
9. Log com prazo. O padrão é guardar para sempre, e cobrar por isso.
10. Etiqueta `sistema` em tudo, para saber de quem é a conta.

> [!atencao] Cola não substitui a página
>
> Limite e preço mudam, e uma cola de 2027 vira armadilha em 2029. Antes de decidir por um número desta página, confira no console, em **Service Quotas**, e na página de preços. Foi assim que o limite da Lambda passou de 15 para 30 minutos enquanto muita gente ainda repetia o antigo.
