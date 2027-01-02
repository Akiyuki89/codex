> [!definicao]
>
> As palavras que a documentação usa sem explicar, **em uma frase cada**. Quando há artigo próprio, o link leva até ele.

> [!analogia] O dicionário da feira
>
> No primeiro dia, a Jandira ouviu "xepa", "fiado" e "caixa k" e não entendeu nada. Uma colega anotou vinte palavras em um papel de pão. Em uma semana, ela não precisava mais do papel.

## Lugar

| Palavra | Quer dizer |
|---|---|
| **Conta** | o espaço fechado onde tudo mora, com número de 12 dígitos |
| **[Região](/conceitos/regioes-da-aws)** | um lugar do mundo, como `sa-east-1` |
| **[AZ](/conceitos/zonas-de-disponibilidade-na-aws)** | prédios separados dentro da região |
| **[Edge location](/conceitos/edge-locations-e-local-zones-na-aws)** | ponto perto do usuário, para conteúdo |
| **[VPC](/conceitos/o-que-e-uma-vpc)** | a sua rede particular na região |
| **Sub-rede** | um pedaço da VPC, em uma zona |

## Identidade e permissão

| Palavra | Quer dizer |
|---|---|
| **[ARN](/conceitos/arn-o-endereco-de-cada-recurso-na-aws)** | o nome completo de um recurso |
| **Principal** | quem está pedindo: pessoa, programa ou serviço |
| **Policy** | o texto em JSON que permite ou nega |
| **Role** (papel) | identidade que alguém veste por um tempo |
| **[STS](/conceitos/aws-sts)** | quem entrega as credenciais temporárias |
| **[SCP](/conceitos/o-que-e-uma-scp)** | o teto de permissões de uma conta inteira |
| **KMS key** | chave de criptografia que não sai da AWS |

## Rodar e guardar

| Palavra | Quer dizer |
|---|---|
| **Instância** | uma máquina do EC2 |
| **[AMI](/conceitos/amis-da-aws)** | o molde de onde a máquina nasce |
| **Task** | um ou mais contêineres rodando juntos no ECS |
| **Serverless** | você não escolhe nem cuida da máquina |
| **Cold start** | a demora do primeiro pedido, quando a função acorda |
| **Bucket** e **objeto** | a caixa e o arquivo, no S3 |
| **Snapshot** | cópia de um disco ou banco em um instante |
| **WCU, RCU e ACU** | unidades de escrita, de leitura e de capacidade |

## Operar

| Palavra | Quer dizer |
|---|---|
| **Endpoint** | o endereço que recebe as chamadas |
| **[Throttling](/conceitos/throttling-e-limite-estourado-na-aws)** | "devagar": você pediu rápido demais |
| **Quota** | o teto de uso da sua conta |
| **Health check** | a pergunta "você está vivo?" feita de tempos em tempos |
| **Failover** | passar para a reserva quando o principal cai |
| **RTO e RPO** | quanto tempo parado e quanto dado perdido se aceita |
| **Drift** | o que existe ficou diferente do que o código diz |
| **Stack** (pilha) | conjunto de recursos criado por um arquivo |
| **Blast radius** | o tamanho do estrago se algo der errado |

## Dinheiro

| Palavra | Quer dizer |
|---|---|
| **On-demand** | preço cheio, sem compromisso |
| **[Spot](/conceitos/instancias-spot-na-aws)** | sobra barata, que pode ser tomada de volta |
| **[Savings Plan](/conceitos/savings-plans-e-instancias-reservadas-na-aws)** | desconto em troca de compromisso |
| **Egress** | dado saindo; é o que se cobra |
| **NAT** | a saída das máquinas privadas, e um item clássico da fatura |

> [!atencao] A mesma palavra, dois sentidos
>
> "Endpoint" é o endereço de um serviço e também o atalho de rede para ele ([VPC endpoint](/conceitos/interface-endpoints-na-aws)). "Cluster" no ECS é um nome; no Aurora, são máquinas e disco. Diante de uma frase que não fecha, desconfie do outro sentido.
