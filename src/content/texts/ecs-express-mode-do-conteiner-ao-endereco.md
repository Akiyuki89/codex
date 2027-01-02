> [!definicao]
>
> Publicar um contêiner no ECS do jeito comum pede [rede, balanceador, firewall](/conceitos/rede-e-balanceamento-no-ecs), certificado, escala e alarmes. São muitas decisões para quem só quer um endereço. O **Express Mode** toma essas decisões por você, com valores padrão, em **um comando**. O resultado é um serviço comum do ECS, na sua conta, e não uma caixa fechada.

> [!analogia] O bufê de casamento completo
>
> Você pode contratar salão, cozinheiro, garçom, som e flores, um por um. Ou ligar para o bufê e dizer: "duzentas pessoas, sábado". Ele traz **o que costuma funcionar**. Não gostou da toalha? Troca a toalha. O que o bufê não aceita é que você traga outro cozinheiro. E a conta soma tudo o que ele trouxe, inclusive o que você não pediu pelo nome.

```animacao
bufe-de-casamento-aws
```

## O comando

```bash
aws ecs create-express-gateway-service \
  --service-name quitanda-api \
  --primary-container '{
    "image": "123456789012.dkr.ecr.sa-east-1.amazonaws.com/quitanda/api:1.5.0",
    "containerPort": 8080,
    "environment": [{ "name": "NIVEL", "value": "info" }]
  }' \
  --execution-role-arn arn:aws:iam::123456789012:role/quitanda-execucao \
  --infrastructure-role-arn arn:aws:iam::123456789012:role/quitanda-express \
  --task-role-arn arn:aws:iam::123456789012:role/quitanda-api \
  --cpu 0.5 --memory 1 --cpu-architecture ARM64 \
  --health-check-path /saude \
  --scaling-target '{"minTaskCount": 2, "maxTaskCount": 10}' \
  --monitor-resources
```

Em três a cinco minutos responde em `https://quitanda-api.ecs.sa-east-1.on.aws`. O `--monitor-resources` fica na tela mostrando cada peça nascer. O [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) não conhece este comando, e por isso a descrição segue a documentação.

## Dois papéis, e um terceiro

| Papel | Quem usa | Para quê |
| --- | --- | --- |
| Execução | O ECS, antes de ligar | Baixar a imagem, escrever registros |
| **Infraestrutura** | O ECS, para montar | Criar balanceador, certificado, firewall, escala |
| Tarefa | O seu programa | Ler o banco, a fila, o bucket. Opcional |

O segundo é a novidade. Ele confia em `ecs.amazonaws.com` e leva uma política pronta da AWS:

```bash papel.sh
aws iam create-role --role-name quitanda-express --assume-role-policy-document '{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "Service": "ecs.amazonaws.com" },
    "Action": "sts:AssumeRole"
  }]}' --query Role.Arn --output text
```

```text saída, do emulador
arn:aws:iam::123456789012:role/quitanda-express
```

```bash
aws iam attach-role-policy --role-name quitanda-express \
  --policy-arn arn:aws:iam::aws:policy/service-role/AmazonECSInfrastructureRoleforExpressGatewayServices
```

Dois tropeços da estreia. Esqueceu o papel:

```text A CLI nem chega a enviar
the following arguments are required: --infrastructure-role-arn
```

E criou o papel há dez segundos: `Unable to assume the service linked role`. Espere um minuto e repita. O papel novo demora a ser conhecido em toda parte.

## O que ele monta

```arvore
quitanda-api
├── serviço-do-ECS # no cluster default, em Fargate
├── balanceador # dividido com até 25 serviços Express
├── certificado # HTTPS do endereço on.aws
├── grupos-de-destino # dois, para a troca em canário
├── firewalls # do balanceador e das tarefas
├── escala # por CPU, alvo de 60%
├── alarme # de erros 5xx, que desfaz a publicação
└── registros # no CloudWatch
```

Sem opções, os padrões são estes:

| | Padrão | Confira porque |
| --- | --- | --- |
| Tamanho | 1 vCPU e 2 GB, **x86** | ARM sai cerca de 20% mais barato |
| Porta | 80 | O seu programa talvez use outra |
| Teste de saúde | `/` | Uma página que exige login reprova |
| Tarefas | De 1 a 20 | Uma só cai junto com a zona |
| Rede | VPC padrão, sub-redes **públicas** | A tarefa ganha IP público |
| Publicação | Canário | Não dá para trocar |

Para tarefas em sub-redes privadas, passe `--network-configuration`. Nesse caso o balanceador nasce **interno**, e o endereço só responde dentro da VPC.

## Quanto custa

A menor versão sensata, com duas tarefas ARM pequenas, e o balanceador em três zonas:

```text Um serviço, sem contar o tráfego
Fargate, CPU (ARM)                 730 vCPU-hora  US$     40,66
Fargate, memória (ARM)             1.460 GB-hora  US$      8,94
Application Load Balancer, ligado      730 horas  US$     24,82
Endereço IPv4 público                3.650 horas  US$     18,25
---------------------------------------------------------------
Total do mês                                      US$     92,67
```

São cinco IPs públicos: três do balanceador e um de cada tarefa. O balanceador e os endereços são quase metade. Com cinco serviços dividindo o mesmo balanceador, essa parte se dilui:

```text Cinco serviços iguais
Fargate, CPU (ARM)                 3.650 vCPU-hora  US$    203,31
Fargate, memória (ARM)               7.300 GB-hora  US$     44,68
Application Load Balancer, ligado        730 horas  US$     24,82
Endereço IPv4 público                  9.490 horas  US$     47,45
-----------------------------------------------------------------
Total do mês                                        US$    320,25
```

Preços de São Paulo em 1º de janeiro de 2027. Ele **não desliga** quando ninguém usa. Para uma página que recebe dez visitas por dia, uma [Lambda com endereço próprio](/conceitos/url-de-funcao-e-resposta-em-streaming-na-lambda) custa quase nada.

## Publicar a versão seguinte

```bash
aws ecs update-express-gateway-service \
  --service-arn arn:aws:ecs:sa-east-1:123456789012:service/default/quitanda-api \
  --primary-container '{"image":"123456789012.dkr.ecr.sa-east-1.amazonaws.com/quitanda/api:1.6.0","containerPort":8080}' \
  --monitor-resources
```

A troca é em [canário](/conceitos/publicacao-blue-green-e-canario-no-ecs): uma fatia dos clientes primeiro, com um alarme vigiando. Deu erro 5xx demais, ele volta. No GitHub, há uma ação oficial, `amazon-ecs-deploy-express-service`.

## Quando não cabe mais

```ramos
O que falta?
Domínio próprio -> Acrescente o nome na regra do balanceador e o certificado no listener
Segundo contêiner, volume, arquivo de ajuste -> Use a sua task definition, com o contêiner principal chamado Main
Tarefas em rede privada com entrada pública -> Monte o serviço comum
Worker que só lê fila -> Serviço comum, sem balanceador
Outra estratégia de publicação -> Serviço comum
```

Passar uma `--task-definition-arn` própria exclui as opções de imagem, CPU, memória e papéis, porque a receita já as traz. Ela precisa de um contêiner `Main`, com uma única porta TCP nomeada.

> [!nao] Vale em São Paulo
>
> A documentação diz que o Express Mode existe em toda região que tem ECS e Fargate, e São Paulo está na lista do Fargate. Nenhum serviço foi criado lá para este artigo.

> [!atencao] Apague pelo comando certo
>
> Use `delete-express-gateway-service`. Ele desmonta o que o Express criou e deixou de ser usado. Depois, confira no console do EC2 se não sobrou balanceador ligado: é a peça que cobra sozinha.
