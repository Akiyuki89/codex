> [!definicao]
>
> As três maiores nuvens resolvem os mesmos problemas com **nomes diferentes**. Esta tabela traduz. Use para ler uma vaga, um desenho ou a documentação de outro provedor.

> [!analogia] O mesmo prato em três cidades
>
> Mandioca, aipim e macaxeira são a **mesma raiz**. Você pede pelo nome da cidade, e come bem nas três. Mas pão de queijo de padaria diferente não tem o mesmo gosto. A tradução põe você na mesa certa. O tempero, só provando.

```animacao
mandioca-aipim-macaxeira-aws
```

## Rodar programas

| O que é | AWS | Azure | Google Cloud |
|---|---|---|---|
| Máquina virtual | EC2 | Virtual Machines | Compute Engine |
| Grupo que cresce sozinho | Auto Scaling | VM Scale Sets | Managed Instance Groups |
| Função | Lambda | Functions | Cloud Run functions |
| Contêiner sem servidor | ECS com Fargate | Container Apps | Cloud Run |
| Kubernetes | EKS | AKS | GKE |
| Guardar imagens | ECR | Container Registry | Artifact Registry |
| Hospedar site com código | Elastic Beanstalk, Amplify | App Service, Static Web Apps | App Engine, Firebase |

## Guardar

| O que é | AWS | Azure | Google Cloud |
|---|---|---|---|
| Objetos | S3 | Blob Storage | Cloud Storage |
| Disco de máquina | EBS | Managed Disks | Persistent Disk, Hyperdisk |
| Pasta de rede | EFS, FSx | Files | Filestore |
| Arquivo morto | S3 Glacier | camada Archive | classe Archive |

## Bancos

| O que é | AWS | Azure | Google Cloud |
|---|---|---|---|
| Relacional gerenciado | RDS | SQL Database, Database for PostgreSQL | Cloud SQL |
| Relacional da casa | Aurora | Hyperscale (no SQL Database) | AlloyDB |
| Relacional em várias regiões | Aurora DSQL | Cosmos DB for PostgreSQL | Spanner |
| Chave e valor, documentos | DynamoDB, DocumentDB | Cosmos DB | Firestore, Bigtable |
| Memória | ElastiCache | Managed Redis | Memorystore |
| Armazém de dados | Redshift | Fabric, Synapse | BigQuery |

## Rede

| O que é | AWS | Azure | Google Cloud |
|---|---|---|---|
| Rede particular | VPC | Virtual Network | VPC |
| Regra de porta | security group | network security group | regra de firewall |
| Balanceador de site | ALB | Application Gateway | Application Load Balancer |
| Entrega perto da pessoa | CloudFront | Front Door | Cloud CDN |
| DNS | Route 53 | Azure DNS | Cloud DNS |
| Linha dedicada | Direct Connect | ExpressRoute | Cloud Interconnect |
| Acesso privado a serviços | PrivateLink | Private Link | Private Service Connect |

## Conversar

| O que é | AWS | Azure | Google Cloud |
|---|---|---|---|
| Fila | SQS | Service Bus, Queue Storage | Cloud Tasks, Pub/Sub |
| Um para muitos | SNS | Service Bus (tópicos) | Pub/Sub |
| Roteador de eventos | EventBridge | Event Grid | Eventarc |
| Fluxo em passos | Step Functions | Logic Apps, Durable Functions | Workflows |
| Correnteza de dados | Kinesis, MSK | Event Hubs | Pub/Sub, Managed Kafka |
| Porta das APIs | API Gateway | API Management | API Gateway, Apigee |

## Segurança e gestão

| O que é | AWS | Azure | Google Cloud |
|---|---|---|---|
| Permissões | IAM | Entra ID com RBAC | IAM |
| Login dos funcionários | IAM Identity Center | Entra ID | Cloud Identity |
| Login dos clientes | Cognito | Entra External ID | Identity Platform |
| Chaves | KMS | Key Vault | Cloud KMS |
| Segredos | Secrets Manager | Key Vault | Secret Manager |
| Firewall de site | WAF | Web Application Firewall | Cloud Armor |
| Métricas e logs | CloudWatch | Monitor | Cloud Monitoring, Cloud Logging |
| Quem fez o quê | CloudTrail | Activity Log | Cloud Audit Logs |
| Infraestrutura em arquivo | CloudFormation | Bicep, ARM | Infrastructure Manager |
| Modelos de IA prontos | Bedrock | Microsoft Foundry | Vertex AI |

## Onde a tradução engana

**A caixa de cada sistema.** Na AWS, a fronteira é a **conta**. No Azure, a assinatura, com grupos de recursos dentro. No Google, o **projeto**. Criar dez projetos no Google é normal; criar dez contas na AWS pede uma organização.

**A rede.** A VPC da AWS vive em **uma região**. A do Google é **global**: uma só rede com sub-redes em vários continentes. Copiar o desenho de um para outro cria peças à toa.

**O endereço de sub-rede.** Na AWS, a sub-rede mora em **uma zona**. No Azure e no Google, ela cobre a região.

**As permissões.** Na AWS, a política é um texto que você escreve, com ações e recursos. Nas outras duas, o comum é dar um **papel pronto** em um lugar da árvore, e ele vale para tudo abaixo.

**O preço do que dorme.** O Cloud Run e o Container Apps podem ir a zero cópias quando ninguém usa. O Fargate fica ligado no mínimo que você pediu.

## Qual aprender primeiro?

```ramos
O que pesa no seu caso?
A empresa onde estou já usa uma -> aprenda essa
Quero a maior quantidade de material e vagas -> confira as vagas da sua cidade; a AWS costuma aparecer bastante
A empresa vive em Windows, Office e .NET -> Azure
Dados e análise são o centro -> olhe o BigQuery, no Google
Já sei uma -> a segunda sai muito mais rápido; comece pela tabela acima
```

Há trilhas completas aqui: [Azure para quem vem da AWS](/conceitos/azure-para-quem-vem-da-aws) e [Google Cloud para quem vem da AWS](/conceitos/gcp-para-quem-vem-da-aws).

> [!atencao] Usar as três "para não depender"
>
> Espalhar um sistema em três nuvens obriga a usar só o que há em comum, e a operar tudo três vezes. A proteção mais barata é outra: dados em formato aberto, contêineres, infraestrutura em código e um **plano de saída** escrito. Veja [quando não usar a AWS](/conceitos/quando-a-nuvem-nao-compensa-na-aws).
