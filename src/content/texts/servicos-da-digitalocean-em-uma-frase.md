> [!definicao]
>
> Um mapa para achar o serviço certo quando você só sabe o que precisa. Cada linha diz **para que serve**, sem os detalhes.

## Rodar código

| Serviço | Em uma frase |
| --- | --- |
| [Droplets](/conceitos/droplets) | Um servidor Linux seu, por mês |
| [GPU Droplets](/conceitos/gpu-droplets) | O mesmo, com placa de vídeo |
| Bare Metal GPUs | Uma máquina física com oito placas |
| [Autoscale pools](/conceitos/autoscale-pools) | Servidores iguais que aumentam e diminuem sozinhos |
| [App Platform](/conceitos/app-platform) | Entrega o código, e ele vai ao ar |
| [Functions](/conceitos/digitalocean-functions) | Uma função que só existe quando alguém chama |
| [MicroVMs](/conceitos/microvms-da-digitalocean) | Maquininhas isoladas que ligam rápido |
| [DOKS](/conceitos/doks) | Kubernetes com o cérebro cuidado por eles |
| [Container Registry](/conceitos/container-registry-da-digitalocean) | A estante das suas imagens |
| [Marketplace](/conceitos/marketplace-da-digitalocean) | Programas prontos em um clique |

## Rede

| Serviço | Em uma frase |
| --- | --- |
| [VPC](/conceitos/vpc-na-digitalocean) | A rua interna, só dos seus recursos |
| [VPC Peering](/conceitos/vpc-peering-na-digitalocean) | Uma ponte entre duas VPCs |
| [NAT Gateway](/conceitos/droplets-privados-e-nat-gateway) | Uma saída única para quem não tem endereço público |
| [Cloud Firewalls](/conceitos/cloud-firewalls) | O porteiro com a lista, antes do servidor |
| [Load Balancers](/conceitos/balanceadores-da-digitalocean) | Quem reparte as visitas |
| [Reserved IPs](/conceitos/ips-na-digitalocean) | O endereço que não muda quando o servidor muda |
| [DNS](/conceitos/dns-na-digitalocean) | A agenda que liga nome a endereço |
| [Certificados](/conceitos/certificados-na-digitalocean) | O cadeado do HTTPS |
| Partner Network Connect | Ligação privada com outras nuvens e escritórios |

## Guardar

| Serviço | Em uma frase |
| --- | --- |
| [Volumes](/conceitos/volumes-da-digitalocean) | Um disco extra que troca de servidor |
| [Network File Storage](/conceitos/network-file-storage) | Uma pasta usada por várias máquinas |
| [Spaces](/conceitos/spaces) | Arquivos por endereço, sem fim de espaço |
| [CDN do Spaces](/conceitos/cdn-do-spaces) | Cópias das fotos perto do visitante |
| [Snapshots](/conceitos/snapshots-na-digitalocean) | A foto do disco, quando você pede |
| [Backups](/conceitos/backups-de-droplets) | A foto do disco, sozinha, todo dia ou semana |
| SnapShooter | Agenda de cópias, até para outras nuvens |

## Bancos

| Serviço | Em uma frase |
| --- | --- |
| [PostgreSQL](/conceitos/postgresql-na-digitalocean) e [MySQL](/conceitos/mysql-na-digitalocean) | Tabelas ligadas entre si |
| [MongoDB](/conceitos/mongodb-na-digitalocean) | Fichas em formato livre |
| [Valkey](/conceitos/valkey-na-digitalocean) | Memória rápida, para o que pode se perder |
| [Kafka](/conceitos/kafka-na-digitalocean) | Um diário de eventos que vários leem |
| [OpenSearch](/conceitos/opensearch-na-digitalocean) | Busca em texto e em registros |
| Vector Databases | Busca por sentido, para IA |

## Inteligência artificial

| Serviço | Em uma frase |
| --- | --- |
| [Inferência serverless](/conceitos/inferencia-serverless-na-digitalocean) | Muitos modelos, um endereço, preço por texto |
| [Inferência dedicada](/conceitos/inferencia-dedicada-na-digitalocean) | Um modelo em placas só suas |
| Inference Router | Escolhe o modelo por você |
| [Knowledge Bases](/conceitos/knowledge-bases-na-digitalocean) | Seus documentos à mão do modelo |
| [Managed Agents](/conceitos/managed-agents-na-digitalocean) | Salas isoladas e ferramentas para agentes |
| Evaluations | Provas para comparar modelos e agentes |
| Agent Data Services | Prepara dados brutos para a IA consultar |

## Ver, proteger e organizar

| Serviço | Em uma frase |
| --- | --- |
| [Insights](/conceitos/digitalocean-insights) | Gráficos, registros e alertas em um painel |
| [Uptime](/conceitos/uptime-na-digitalocean) | Alguém de fora testando o seu site |
| [Secrets Manager](/conceitos/secrets-manager-da-digitalocean) | O cofre das senhas |
| [CSPM](/conceitos/cspm-da-digitalocean) | A vistoria de segurança |
| [DDoS Protection](/conceitos/ddos-na-digitalocean) | O segurança da calçada, grátis |
| [Projetos](/conceitos/projetos-e-tags-na-digitalocean) | Pastas para os recursos |
| [Times](/conceitos/times-e-papeis-na-digitalocean) | Quem entra e o que pode |
| [doctl](/conceitos/doctl) | O painel, pelo terminal |
| [API](/conceitos/api-da-digitalocean) | O painel, para programas |

## Da mesma casa

| Serviço | Em uma frase |
| --- | --- |
| Cloudways | Hospedagem com alguém cuidando do servidor, boa para WordPress |
| Launchpad | Conjuntos prontos de vários serviços, para começar |

## Nomes que mudaram

| Antes | Hoje |
| --- | --- |
| Floating IP | Reserved IP |
| Managed Redis | [Managed Valkey](/conceitos/valkey-na-digitalocean) |
| GenAI Platform, Gradient AI Platform | Inference, Knowledge Bases e Managed Agents |
| DigitalOcean Monitoring | Parte do [Insights](/conceitos/digitalocean-insights) |
| Paperspace | Parte da linha de GPUs da DigitalOcean |

> [!atencao] Nome antigo no código
>
> Na API, no `doctl` e no Terraform, alguns nomes velhos continuam, como `floating_ip` e `agent_platform`. Funcionam, mas em projeto novo prefira o nome atual quando existir.
