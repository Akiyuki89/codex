> [!definicao]
>
> Um **dicionário** para quem já conhece a AWS ou o Azure. Os pares são **aproximados**: servem para achar o caminho, e não para copiar a arquitetura.

> [!analogia] O teclado de outro país
>
> As letras são as mesmas, e você já sabe digitar. Mas o **acento** mudou de lugar. Nos primeiros dias, o erro não é de português. É de **dedo**.

## O dicionário

| AWS | Azure | Google Cloud |
| --- | --- | --- |
| Conta | Assinatura | [Projeto](/conceitos/projetos-no-gcp) |
| Organizations | Grupos de gerenciamento | [Organização e pastas](/conceitos/hierarquia-do-gcp) |
| EC2 e Auto Scaling | VMs e Scale Sets | [Compute Engine](/conceitos/compute-engine) e [MIG](/conceitos/managed-instance-groups) |
| EKS | AKS | [GKE](/conceitos/gke) |
| Fargate e App Runner | Container Apps | [Cloud Run](/conceitos/cloud-run) |
| Lambda | Functions | [Cloud Run functions](/conceitos/cloud-run-functions) |
| AWS Batch | Batch | [Batch](/conceitos/batch-no-gcp) |
| ECR | ACR | [Artifact Registry](/conceitos/artifact-registry) |
| S3 | Blob Storage | [Cloud Storage](/conceitos/cloud-storage) |
| EBS e EFS | Managed Disks e Files | [Discos](/conceitos/discos-no-compute-engine) e [Filestore](/conceitos/filestore) |
| RDS e Aurora | Azure SQL e PostgreSQL | [Cloud SQL](/conceitos/cloud-sql) e [AlloyDB](/conceitos/alloydb) |
| DynamoDB | Cosmos DB | [Firestore](/conceitos/firestore) ou [Bigtable](/conceitos/bigtable) |
| Aurora DSQL | — | [Spanner](/conceitos/spanner) |
| ElastiCache | Managed Redis | [Memorystore](/conceitos/memorystore) |
| Redshift e Athena | Fabric | [BigQuery](/conceitos/bigquery) |
| SNS e SQS | Service Bus | [Pub/Sub](/conceitos/pub-sub) e [Cloud Tasks](/conceitos/cloud-tasks) |
| EventBridge | Event Grid | [Eventarc](/conceitos/eventarc) |
| Step Functions | Durable Functions e Logic Apps | [Workflows](/conceitos/workflows-do-gcp) |
| ALB, NLB e Global Accelerator | Application Gateway e Front Door | [Load balancing](/conceitos/load-balancing-no-gcp) |
| CloudFront | Front Door | [Cloud CDN](/conceitos/cloud-cdn) |
| Route 53 | Azure DNS | [Cloud DNS](/conceitos/cloud-dns) |
| Transit Gateway | Virtual WAN | [Network Connectivity Center](/conceitos/network-connectivity-center) |
| PrivateLink | Private endpoint | [Private Service Connect](/conceitos/private-service-connect) |
| WAF e Shield | WAF e DDoS Protection | [Cloud Armor](/conceitos/cloud-armor) |
| Secrets Manager e KMS | Key Vault | [Secret Manager](/conceitos/secret-manager-do-gcp) e [Cloud KMS](/conceitos/cloud-kms) |
| SCP | Azure Policy | [Organization Policy](/conceitos/organization-policy) |
| CloudWatch e X-Ray | Azure Monitor | [Monitoring](/conceitos/cloud-monitoring), [Logging](/conceitos/cloud-logging) e [Trace](/conceitos/cloud-trace) |
| CloudTrail | Activity log | [Cloud Audit Logs](/conceitos/cloud-audit-logs) |
| GuardDuty e Security Hub | Defender for Cloud | [Security Command Center](/conceitos/security-command-center) |
| CodeBuild e CodeDeploy | Azure Pipelines | [Cloud Build](/conceitos/cloud-build) e [Cloud Deploy](/conceitos/cloud-deploy) |
| Bedrock e SageMaker | Foundry | [Vertex AI](/conceitos/vertex-ai) |

## Onde a tradução engana

**1. A VPC é do mundo inteiro.** Na AWS e no Azure, a rede vive em uma região. Aqui, **uma** VPC tem sub-redes em qualquer região, e elas já se enxergam. Não é preciso ligar São Paulo à Virgínia.

**2. A sub-rede é da região.** Na AWS, ela mora em uma zona. Aqui, ela cobre **todas** as zonas da região, e quem escolhe a zona é a máquina.

**3. Não existe sub-rede pública.** O que faz uma máquina pública é ter **IP externo** e uma regra que deixe entrar. Não há *internet gateway* para criar.

**4. O firewall é da rede.** Não se prende um *security group* à placa. A regra mora na VPC e aponta para quem vale, por conta de serviço ou etiqueta. E ela pode **negar**, com prioridade.

**5. A role virou uma conta.** O que na AWS é uma *role* da instância, aqui é uma [conta de serviço](/conceitos/service-accounts): tem e-mail, recebe papéis e **também** pode ser alvo deles.

**6. A política fica no recurso.** Na AWS, escreve-se um JSON e prende-se à pessoa. Aqui, vai-se ao recurso, à pasta ou ao projeto e diz-se: "**este** grupo tem **este** papel **aqui**". E isso desce para tudo o que está dentro.

**7. Projeto é barato: use muitos.** Criar uma conta na AWS é um evento. Aqui, um projeto nasce em segundos. Um por sistema e por ambiente é o normal.

**8. O balanceador é global.** Um só endereço atende o mundo e leva à região mais próxima. Não é preciso somar DNS e Global Accelerator.

**9. As APIs vêm desligadas.** O primeiro erro de quase todo mundo é este: o serviço existe, a permissão está certa, e falta [ligar a API](/conceitos/projetos-no-gcp) no projeto.

**10. Pub/Sub junta dois.** O tópico é o SNS, e cada assinatura é uma SQS. Não se montam os dois separados.

```ramos
O que levar e o que reaprender
Leve -> Zonas, menor privilégio, infraestrutura em código, etiquetas de custo
Reaprenda -> Hierarquia, IAM, VPC global e firewall. Aqui moram os erros
Não traduza -> Trocar peça por peça. Redesenhe com o que esta nuvem faz de melhor
```

## Quando cada uma brilha

| Nuvem | Costuma ser escolhida por |
| --- | --- |
| **AWS** | Variedade de serviços, e gente no mercado que já conhece |
| **Azure** | Empresa que vive de Microsoft: Windows, Entra ID, Office |
| **Google Cloud** | Dados com BigQuery, Kubernetes, rede global e IA |

As três resolvem uma loja, um banco ou um aplicativo. O que decide, na prática, é o que o **seu time** já sabe, e o contrato que a empresa já tem.

> [!sim] Comece por quatro artigos
>
> [Hierarquia](/conceitos/hierarquia-do-gcp), [IAM](/conceitos/iam-do-gcp), [contas de serviço](/conceitos/service-accounts) e [VPC](/conceitos/vpc-do-gcp). Quem entende esses quatro se vira no resto.

> [!nao] Recriar a AWS dentro do Google
>
> Uma VPC por região, com *peering* entre todas, uma conta de serviço com permissão para tudo e chaves em arquivo. Funciona, e desperdiça justamente o que esta nuvem tem de melhor.

> [!dominio]
>
> Quem conhece **uma** nuvem a fundo aprende a segunda em semanas, porque os problemas são os mesmos: identidade, rede, falha, custo. Quem decora nomes de serviço começa do zero a cada vez. Ao estudar qualquer peça nova, pergunte: "que problema isto resolve, e como eu resolvia antes?".
