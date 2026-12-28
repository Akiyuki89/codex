> [!definicao]
>
> A **DigitalOcean** é um **provedor de nuvem**. Ela aluga servidores, discos, redes, bancos de dados e plataformas prontas, com um catálogo menor que o das gigantes e voltado a quem desenvolve.

> [!analogia] A praia bem organizada
>
> Imagine uma praia com uma única administração. Num balcão só, você aluga o **quiosque**, o **depósito**, a **caixa de som** e o **salva-vidas**. As placas são poucas e claras, e o preço está escrito na lousa. A DigitalOcean quer ser essa praia.

```animacao
balcao-da-praia-digitalocean
```

## O catálogo, em português claro

| Preciso de… | Nome na DigitalOcean |
| --- | --- |
| Um servidor só meu | [Droplet](/conceitos/droplets) |
| Pôr meu código no ar sem cuidar de servidor | [App Platform](/conceitos/app-platform) |
| Rodar uma função de vez em quando | [Functions](/conceitos/digitalocean-functions) |
| Kubernetes sem montar o cérebro dele | [DOKS](/conceitos/doks) |
| Guardar imagens de contêiner | [Container Registry](/conceitos/container-registry-da-digitalocean) |
| Um disco a mais no servidor | [Volumes](/conceitos/volumes-da-digitalocean) |
| Guardar fotos, vídeos e backups | [Spaces](/conceitos/spaces) |
| Uma pasta usada por vários servidores | [Network File Storage](/conceitos/network-file-storage) |
| Banco de dados sem administrar | [Managed Databases](/conceitos/bancos-gerenciados-da-digitalocean) |
| Uma rede só minha e um portão | [VPC](/conceitos/vpc-na-digitalocean) e [Cloud Firewalls](/conceitos/cloud-firewalls) |
| Dividir visitas entre servidores | [Load Balancer](/conceitos/balanceadores-da-digitalocean) |
| Usar modelos de IA | [Inference](/conceitos/ia-na-digitalocean) |
| Saber se está tudo bem | [Insights](/conceitos/digitalocean-insights) e [Uptime](/conceitos/uptime-na-digitalocean) |

Não decore. Volte a esta tabela sempre que um nome aparecer.

## Como se fala com ela

Quatro portas levam ao mesmo lugar:

- o **painel** (*Control Panel*), no navegador, em `cloud.digitalocean.com`;
- o [doctl](/conceitos/doctl), no terminal;
- a [API](/conceitos/api-da-digitalocean), para programas;
- o [Terraform](/conceitos/terraform-na-digitalocean), que lê um arquivo e cria tudo.

Comece pelo painel para **enxergar**. Passe para os outros quando precisar **repetir**.

## Os estágios de um serviço

Um selo ao lado do nome diz o quanto dá para confiar nele:

| Selo | Significado |
| --- | --- |
| ***Private preview*** | Só por convite, sem suporte formal. Longe da produção |
| ***Public preview*** | Aberto a todos para testar. A própria empresa não recomenda carga sensível |
| ***General availability*** (GA) | Pronto para produção |

> [!sim] Quando ela brilha
>
> Sites, APIs, lojas, SaaS pequeno e médio, estudo e projetos em que uma equipe curta cuida de tudo.

> [!nao] Quando olhar para outro lado
>
> Se você precisa de datacenter no Brasil, de dezenas de serviços muito específicos ou de permissões por recurso individual, leia a [comparação](/conceitos/digitalocean-ou-outra-nuvem) antes.

> [!atencao] Nomes antigos confundem
>
> Muito tutorial fala em *Floating IP*, *Managed Redis* e *Gradient AI Platform*. Hoje são [Reserved IP](/conceitos/ips-na-digitalocean), [Valkey](/conceitos/valkey-na-digitalocean) e [Inference, Knowledge Bases e Managed Agents](/conceitos/ia-na-digitalocean).
