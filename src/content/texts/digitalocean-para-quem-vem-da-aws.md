> [!definicao]
>
> Se você já conhece outra nuvem, use as tabelas para traduzir os nomes. Depois leia a última parte: é onde os hábitos antigos dão problema.

## Computação

| DigitalOcean | AWS | Azure | Google Cloud |
| --- | --- | --- | --- |
| [Droplet](/conceitos/droplets) | EC2, Lightsail | [Virtual Machines](/conceitos/azure-virtual-machines) | [Compute Engine](/conceitos/compute-engine) |
| [Autoscale pool](/conceitos/autoscale-pools) | Auto Scaling Group | VM Scale Sets | Managed Instance Group |
| [App Platform](/conceitos/app-platform) | Elastic Beanstalk, Amplify | [App Service](/conceitos/azure-app-service) | [Cloud Run](/conceitos/cloud-run) |
| [Functions](/conceitos/digitalocean-functions) | [Lambda](/conceitos/aws-lambda) | [Azure Functions](/conceitos/azure-functions) | Cloud Run functions |
| [DOKS](/conceitos/doks) | [EKS](/conceitos/amazon-eks) | [AKS](/conceitos/aks) | [GKE](/conceitos/gke) |
| [Container Registry](/conceitos/container-registry-da-digitalocean) | ECR | Container Registry | Artifact Registry |

## Rede

| DigitalOcean | AWS | Azure | Google Cloud |
| --- | --- | --- | --- |
| [VPC](/conceitos/vpc-na-digitalocean) | VPC | Virtual Network | VPC |
| [Cloud Firewall](/conceitos/cloud-firewalls) | Security Group | Network Security Group | Regras de firewall da VPC |
| [Load Balancer](/conceitos/balanceadores-da-digitalocean) | ALB e NLB | Application Gateway e Load Balancer | Cloud Load Balancing |
| [Reserved IP](/conceitos/ips-na-digitalocean) | Elastic IP | Public IP estático | IP externo estático |
| [NAT Gateway](/conceitos/droplets-privados-e-nat-gateway) | NAT Gateway | NAT Gateway | Cloud NAT |
| [DNS](/conceitos/dns-na-digitalocean) | Route 53 | Azure DNS | Cloud DNS |
| [CDN do Spaces](/conceitos/cdn-do-spaces) | CloudFront | Front Door | Cloud CDN |

## Dados

| DigitalOcean | AWS | Azure | Google Cloud |
| --- | --- | --- | --- |
| [Volumes](/conceitos/volumes-da-digitalocean) | EBS | Managed Disks | Persistent Disk |
| [Spaces](/conceitos/spaces) | [S3](/conceitos/amazon-s3) | [Blob Storage](/conceitos/azure-blob-storage) | [Cloud Storage](/conceitos/cloud-storage) |
| [Network File Storage](/conceitos/network-file-storage) | EFS | Azure Files | Filestore |
| [PostgreSQL e MySQL](/conceitos/bancos-gerenciados-da-digitalocean) | RDS, Aurora | Database for PostgreSQL e MySQL | [Cloud SQL](/conceitos/cloud-sql) |
| [Valkey](/conceitos/valkey-na-digitalocean) | ElastiCache | Azure Managed Redis | Memorystore |
| [MongoDB](/conceitos/mongodb-na-digitalocean) | DocumentDB | Cosmos DB | Firestore |
| [Kafka](/conceitos/kafka-na-digitalocean) | MSK | Event Hubs | Managed Service for Apache Kafka |
| [OpenSearch](/conceitos/opensearch-na-digitalocean) | OpenSearch Service | AI Search | — |

## Operação e IA

| DigitalOcean | AWS | Azure | Google Cloud |
| --- | --- | --- | --- |
| [Insights](/conceitos/digitalocean-insights) | CloudWatch | Azure Monitor | Cloud Monitoring e Logging |
| [Secrets Manager](/conceitos/secrets-manager-da-digitalocean) | Secrets Manager | Key Vault | Secret Manager |
| [CSPM](/conceitos/cspm-da-digitalocean) | Security Hub | Defender for Cloud | Security Command Center |
| [Papéis do time](/conceitos/times-e-papeis-na-digitalocean) | IAM | Entra ID e RBAC | IAM |
| [Inferência](/conceitos/inferencia-serverless-na-digitalocean) | Bedrock | Microsoft Foundry | Vertex AI |
| — | SQS | Service Bus | Pub/Sub |
| — | DynamoDB | Cosmos DB | Firestore |
| — | WAF | Web Application Firewall | Cloud Armor |

Para fila, use uma tabela no banco, o [Valkey](/conceitos/valkey-na-digitalocean) com uma biblioteca de [filas](/conceitos/filas-de-tarefas) ou o Kafka gerenciado. Para WAF, um serviço de fora, como a Cloudflare.

## O que muda nos hábitos

| Você está acostumado com | Aqui |
| --- | --- |
| Zonas dentro da região | Não há. Redundância maior é outra [região](/conceitos/regioes-da-digitalocean) |
| Permissão por recurso | O papel vale para o time todo. Separe por [time](/conceitos/times-e-papeis-na-digitalocean) |
| Servidor com identidade própria | Não há papel ligado ao Droplet: use token ou chave com escopo pequeno |
| Conta com centenas de linhas | Poucas tarifas, e franquia de tráfego incluída |
| Sub-redes públicas e privadas | A VPC é mais direta; [Droplet privado](/conceitos/droplets-privados-e-nat-gateway) é uma escolha na criação |
| Região no Brasil | Não há. A mais próxima costuma ser a da costa leste dos Estados Unidos |

```bash
# os dois fazem a mesma coisa: listar servidores
aws ec2 describe-instances --region us-east-1
doctl compute droplet list --region nyc3
```

O Spaces entende a linguagem do S3. Muitos programas funcionam trocando só o endereço:

```bash
aws s3 ls s3://quiosque-fotos \
  --endpoint-url https://nyc3.digitaloceanspaces.com --region us-east-1
```

> [!sim] Combine as nuvens com motivo
>
> É comum deixar a aplicação na DigitalOcean e usar um serviço específico de outra. Só lembre que os dados que atravessam pagam saída e demoram mais.

> [!atencao] Parecido não é igual
>
> O `s3://` funciona, mas políticas, classes e eventos diferem. Antes de migrar, liste os recursos **avançados** que você usa em cada serviço e procure cada um na página de limites do equivalente.
