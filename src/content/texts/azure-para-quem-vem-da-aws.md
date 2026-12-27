> [!definicao]
>
> Um **dicionário** para quem já conhece a AWS. Os pares são **aproximados**: servem para achar o caminho, e não para copiar a arquitetura.

> [!analogia] Mesmo carro, outro lado
>
> Em Londres, você já sabe dirigir. O volante está do **outro lado**. Os primeiros erros não são de direção. São de **reflexo**.

## O dicionário

| AWS | Azure |
| --- | --- |
| EC2 e Auto Scaling | [Virtual Machines](/conceitos/azure-virtual-machines) e [Scale Sets](/conceitos/vm-scale-sets) |
| EBS e EFS | [Managed Disks](/conceitos/azure-managed-disks) e [Azure Files](/conceitos/azure-files) |
| S3 | [Blob Storage](/conceitos/azure-blob-storage) |
| Lambda | [Azure Functions](/conceitos/azure-functions) |
| Fargate e App Runner | [Container Apps](/conceitos/azure-container-apps) |
| EKS e ECR | [AKS](/conceitos/aks) e [ACR](/conceitos/azure-container-registry) |
| Elastic Beanstalk | [App Service](/conceitos/azure-app-service) |
| RDS e Aurora | [Azure SQL](/conceitos/azure-sql-database) e [PostgreSQL flexível](/conceitos/azure-database-for-postgresql) |
| DynamoDB | [Cosmos DB](/conceitos/azure-cosmos-db) |
| ElastiCache | [Managed Redis](/conceitos/azure-managed-redis) |
| SQS e SNS | [Service Bus](/conceitos/azure-service-bus) |
| EventBridge | [Event Grid](/conceitos/azure-event-grid) |
| Kinesis Data Streams | [Event Hubs](/conceitos/azure-event-hubs) |
| Step Functions | [Durable Functions](/conceitos/durable-functions) ou [Logic Apps](/conceitos/azure-logic-apps) |
| API Gateway | [API Management](/conceitos/azure-api-management) |
| CloudFront e Global Accelerator | [Front Door](/conceitos/azure-front-door) |
| ALB e NLB | [Application Gateway](/conceitos/application-gateway) e [Load Balancer](/conceitos/azure-load-balancer) |
| Route 53 | [Azure DNS](/conceitos/azure-dns) e [Traffic Manager](/conceitos/traffic-manager) |
| VPC e Transit Gateway | [VNet](/conceitos/azure-vnet) e [Virtual WAN](/conceitos/azure-virtual-wan) |
| PrivateLink | [Private endpoint](/conceitos/private-endpoint) |
| Direct Connect | [ExpressRoute](/conceitos/vpn-gateway-e-expressroute) |
| IAM | [Entra ID](/conceitos/microsoft-entra-id) e [Azure RBAC](/conceitos/azure-rbac) |
| Cognito | [Entra External ID](/conceitos/microsoft-entra-external-id) |
| Secrets Manager e KMS | [Key Vault](/conceitos/azure-key-vault) |
| CloudWatch e X-Ray | [Azure Monitor](/conceitos/azure-monitor) e [Application Insights](/conceitos/application-insights) |
| CloudTrail | *Activity log* |
| GuardDuty e Security Hub | [Defender for Cloud](/conceitos/defender-for-cloud) e [Sentinel](/conceitos/microsoft-sentinel) |
| CloudFormation | [Bicep](/conceitos/bicep) |
| Organizations e Control Tower | [Grupos de gerenciamento](/conceitos/hierarquia-do-azure) e [landing zones](/conceitos/azure-landing-zones) |
| Bedrock e SageMaker | [Foundry](/conceitos/microsoft-foundry) e [Azure Machine Learning](/conceitos/azure-machine-learning) |

## Onde a tradução engana

**1. O grupo de recursos.** Na AWS, tudo fica solto na conta. No Azure, **todo** recurso mora em um [grupo](/conceitos/resource-groups), e apagar o grupo apaga tudo.

**2. A permissão.** Na AWS, a política diz o que pode, e onde. No Azure, você junta **papel** + **pessoa** + **escopo**, e ela **desce** da assinatura até o recurso. Não há como tirar embaixo o que foi dado em cima.

**3. Papel de gestão e papel de dados.** Ser *Owner* do Storage **não** deixa ler os arquivos com a sua identidade. É outro papel.

**4. A sub-rede.** Na AWS, ela vive em **uma zona**. No Azure, atravessa **todas**. Quem tem zona é a VM.

**5. O NSG.** Parece o *security group*, mas tem **prioridade** e regra de **negar**, e vale também na sub-rede.

**6. Público ou privado.** Não existe *internet gateway* para criar. O que torna algo público é ter um **IP público**, e a saída pede um [NAT Gateway](/conceitos/nat-gateway-no-azure).

**7. Parar a VM.** Na AWS, *stop* para a cobrança. No Azure, desligar **por dentro** continua cobrando: é preciso *deallocate*.

**8. A role da instância.** O par é a [identidade gerenciada](/conceitos/managed-identities). Ela existe **como recurso**, e pode servir a vários.

```ramos
O que levar da AWS e o que reaprender?
Leve: zonas, privilégio mínimo, infraestrutura em código -> Vale igual
Reaprenda: hierarquia, RBAC, nomes de rede -> Aqui moram os erros
Não traduza peça por peça -> Redesenhe com o que o Azure tem de melhor
```

> [!sim] Comece por três artigos
>
> [Hierarquia](/conceitos/hierarquia-do-azure), [RBAC](/conceitos/azure-rbac) e [identidades gerenciadas](/conceitos/managed-identities). Quem entende esses três se vira no resto.
