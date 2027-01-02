> [!definicao]
>
> A AWS muda nomes e fecha serviços. Por isso, um curso de três anos atrás ensina telas que não existem. Esta página diz **como se chama hoje** e **o que usar no lugar**. As datas são da documentação oficial, lida em 2 de janeiro de 2027.

> [!analogia] A rua que mudou de nome
>
> O mapa antigo diz "Rua das Flores". A placa diz "Avenida Brasil". É a mesma rua, e a sua tia ainda chama pelo nome velho. Outra coisa é a **padaria que fechou**: o mapa mostra, você vai até lá, e acha a porta de ferro. Um bom guia separa os dois casos.

```animacao
rua-e-padaria-aws
```

## As três situações

| Situação | Quem já usa | Quem chega agora |
|---|---|---|
| **Manutenção** (*maintenance*) | continua, sem novidades | não entra |
| **Encerramento marcado** (*sunset*) | precisa sair até a data | não entra |
| **Fim** (*end of life*) | desligado | não existe |

A AWS anuncia essas mudanças em poucas datas por ano, e costuma dar cerca de doze meses no encerramento.

## Mudou de nome

| Nome antigo | Nome de hoje |
|---|---|
| CloudWatch Events | EventBridge |
| Kinesis Data Firehose | Data Firehose |
| Kinesis Data Analytics | Managed Service for Apache Flink |
| Elasticsearch Service | OpenSearch Service |
| QuickSight | Quick Sight, parte do Amazon Quick |
| AWS SSO | IAM Identity Center |
| Aurora Serverless v2 | Aurora Serverless |
| Certificação SysOps | CloudOps Engineer |
| CodeWhisperer, depois Q Developer | Kiro, nos editores |
| AWS Chatbot | Amazon Q Developer no chat |
| Pinpoint SMS | End User Messaging |
| GameLift | GameLift Servers |
| AppStream 2.0 | WorkSpaces Applications |
| Application Composer | Infrastructure Composer, encerrado em dezembro de 2026 |

Nos **comandos**, o nome velho fica: `aws firehose`, `aws kinesisanalyticsv2`, `aws sso-admin`, `aws pinpoint-sms-voice-v2`. Mudar quebraria os programas de todo mundo.

## Fechado para quem chega

| Serviço | Anúncio | No lugar |
|---|---|---|
| App Runner | março de 2026 | [ECS Express Mode](/conceitos/app-runner-o-que-mudou-na-aws) |
| CloudTrail Lake | março de 2026 | trilha no S3, com Athena |
| Audit Manager | março de 2026 | AWS Config, e ferramentas de parceiros |
| Bedrock Agents Classic | junho de 2026 | [AgentCore](/conceitos/agentes-no-bedrock) |
| Amazon Q Business | junho de 2026 | Amazon Quick |
| Kendra | junho de 2026 | bases de conhecimento do Bedrock, OpenSearch |
| SageMaker Ground Truth, Clarify, Model Monitor | junho de 2026 | ferramentas abertas, no próprio SageMaker |
| Cognito Sync | junho de 2026 | AppSync |
| Simple AD | junho de 2026 | Managed Microsoft AD |
| Systems Manager Incident Manager e Change Manager | novembro de 2025 | ferramenta de plantão externa; [Automation](/conceitos/ssm-automation) |
| S3 Object Lambda | novembro de 2025 | uma Lambda na frente, ou CloudFront |
| CodeCatalyst | novembro de 2025 | GitHub, GitLab ou CodePipeline |
| Migration Hub e Application Discovery | outubro e novembro de 2025 | [AWS Transform](/conceitos/avaliar-o-que-migrar-primeiro-na-aws) |
| CodeGuru Reviewer, Fraud Detector | outubro de 2025 | outras ferramentas de análise |
| Timestream for LiveAnalytics | junho de 2025 | [Timestream for InfluxDB](/conceitos/dados-de-tempo-timestream-e-as-opcoes-na-aws) |
| FSx File Gateway | outubro de 2024 | S3 File Gateway, ou FSx direto |
| Cloud9 | julho de 2024 | [CloudShell](/conceitos/aws-cloudshell), ou o editor no seu computador |
| S3 Select, Forecast, CloudSearch | julho de 2024 | Athena; SageMaker; OpenSearch |

A coluna "no lugar" mistura a recomendação da AWS com o que esta trilha ensina. Cada caso pede conferência.

## Com data para acabar

| Serviço | Fim |
|---|---|
| WorkMail | 31 de março de 2027 |
| RDS Custom for Oracle | 31 de março de 2027 |
| Plugins do Q Developer nos editores | 30 de abril de 2027 |
| DevOps Guru | 29 de setembro de 2027 |
| Managed Blockchain | 29 de setembro de 2027 |
| Firehose com destino Snowflake | 15 de dezembro de 2027 |
| Data Exchange | 28 de fevereiro de 2028 |

## Já acabou

| Serviço | Fim |
|---|---|
| Infrastructure Composer, a tela | 7 de dezembro de 2026; segue no VS Code |
| Proton | outubro de 2026 |
| Pinpoint, a parte de campanhas | 30 de outubro de 2026 |
| App Mesh | 30 de setembro de 2026 |
| Chime, o aplicativo | 20 de fevereiro de 2026 |
| Elastic Transcoder, MediaStore | novembro de 2025 |
| SDK para JavaScript, versão 2 | 8 de setembro de 2025 |
| QLDB | 31 de julho de 2025 |
| WorkDocs | abril de 2025 |

## Como não ser pego

```ramos
Vai escolher um serviço da AWS?
Está em "Services in Maintenance" na documentação -> escolha outro
Está em "Services in Sunset" -> nem para teste
Não aparece em nenhuma -> olhe o histórico do documento: há novidade nos últimos 12 meses?
Já uso, e entrou na lista -> não é urgente como um incêndio; ponha a saída no plano do semestre
```

O [AWS Health](/conceitos/avisos-que-afetam-a-sua-conta-na-aws) avisa quando algo que **você usa** tem data para acabar. Ligue-o a um e-mail que alguém lê.

> [!atencao] O tutorial que não abre
>
> Você segue o passo a passo, e o botão não existe. Antes de achar que fez algo errado, olhe a **data** do texto, e procure o serviço nesta página. Com nuvem, material de mais de dois anos precisa de conferência.
