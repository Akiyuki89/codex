> [!definicao]
>
> **Amazon VPC Lattice** liga **serviços**, e não redes. Você registra o serviço, diz quem pode chamá-lo, e quem está na mesma rede de serviços o alcança pelo nome, de qualquer VPC ou conta da empresa.

> [!analogia] A telefonista
>
> Num prédio antigo, ninguém discava direto. Ligava-se para a telefonista: "quero falar com o estoque". Ela sabia em que andar o estoque estava naquele dia, conferia se aquela pessoa podia ligar para lá e completava. Mudou de andar? Só ela precisava saber.

```animacao
telefonista-do-predio-aws
```

## Três jeitos de juntar, três tamanhos

| | O que se liga | Quem controla |
| --- | --- | --- |
| [Peering e Transit Gateway](/conceitos/vpc-peering-ou-transit-gateway) | Redes inteiras | Rotas e portas |
| [PrivateLink](/conceitos/aws-privatelink) | Um serviço, para um consumidor por vez | Quem aceita o pedido |
| **VPC Lattice** | Muitos serviços entre muitos times | Nome, método, caminho e identidade |

Com trinta microsserviços em seis contas, as duas primeiras formas viram um emaranhado. E nenhuma delas entende "o time de relatórios pode **ler** pedidos, e não apagar".

## As peças

```arvore
rede-quitanda # service network: o grupo de quem pode se achar
├── vpc-pedidos # VPC associada: quem está nela pode chamar
├── vpc-relatorios # outra conta, mesma rede de serviços
├── servico-estoque # o nome que se chama
│   ├── ouvinte-https # porta 443
│   ├── regra-leitura # GET /itens vai para o grupo A
│   └── grupo-a # target group: servidores, contêineres, Lambda ou ALB
└── politica # quem pode chamar o quê
```

Quem oferece cria o **serviço**. Quem administra cria a **rede de serviços**. A associação de uma VPC dá acesso a tudo que está na rede de serviços, filtrado pelas políticas.

## Como a chamada encontra o caminho

**De pedidos a estoque**

```fluxo
O programa chama https://estoque.quitanda.internal
O DNS da VPC devolve um endereço 169.254.171.x | é um endereço reservado, e não da sua rede
A placa do servidor reconhece esse endereço e desvia para o Lattice
O Lattice confere a política | a identidade veio assinada no pedido
Escolhe um alvo saudável, na outra conta | e entrega
```

Como o endereço não pertence a nenhuma VPC, não faz diferença se as duas usam `10.0.0.0/16`. É por isso que ele resolve o caso das faixas repetidas.

## Montar, em Terraform

Conferido com `terraform validate`:

```hcl lattice.tf
resource "aws_vpclattice_service_network" "quitanda" {
  name      = "rede-quitanda"
  auth_type = "AWS_IAM" # sem isto, quem está na rede chama tudo
}

resource "aws_vpclattice_service_network_vpc_association" "pedidos" {
  vpc_identifier             = aws_vpc.pedidos.id
  service_network_identifier = aws_vpclattice_service_network.quitanda.id
  security_group_ids         = [aws_security_group.chama.id]
}

resource "aws_vpclattice_service" "estoque" {
  name      = "estoque"
  auth_type = "AWS_IAM"
}

resource "aws_vpclattice_service_network_service_association" "estoque" {
  service_identifier         = aws_vpclattice_service.estoque.id
  service_network_identifier = aws_vpclattice_service_network.quitanda.id
}

resource "aws_vpclattice_target_group" "estoque" {
  name = "estoque-v1"
  type = "IP"
  config {
    port           = 3000
    protocol       = "HTTP"
    vpc_identifier = aws_vpc.estoque.id
  }
}

resource "aws_vpclattice_listener" "https" {
  name               = "https"
  protocol           = "HTTPS"
  service_identifier = aws_vpclattice_service.estoque.id
  default_action {
    forward {
      target_groups { target_group_identifier = aws_vpclattice_target_group.estoque.id }
    }
  }
}
```

O resultado:

```text saída
Success! The configuration is valid.
```

Repare: as duas VPCs têm a **mesma** faixa. Com peering, isso já teria falhado.

## Permissão por identidade

A política do serviço é um JSON do [IAM](/conceitos/politicas-de-identidade-e-de-recurso-na-aws). Esta deixa o papel de relatórios só ler:

```json politica-estoque.json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "AWS": "arn:aws:iam::210987654321:role/quitanda-relatorios" },
    "Action": "vpc-lattice-svcs:Invoke",
    "Resource": "*",
    "Condition": { "StringEquals": { "vpc-lattice-svcs:RequestMethod": "GET" } }
  }]
}
```

Para isso funcionar, o programa precisa **assinar** o pedido com as credenciais dele (SigV4). Sem assinatura, ele chega como anônimo e recebe `403`. É a parte que mais dá trabalho: cada linguagem tem a sua biblioteca. A liberação é negada por padrão quando `auth_type` é `AWS_IAM` e não há política.

## Recursos também, e não só HTTP

Ele também liga **recursos** por TCP, como um banco do RDS, sem balanceador na frente. Um *resource gateway* fica na VPC do banco, e uma *resource configuration* diz qual endereço e porta podem ser vistos.

## Quanto custa

Em São Paulo, em 1º de janeiro de 2027: US$ 0,04 por hora por serviço, US$ 0,04 por GB, e um valor por pedido acima de uma cota gratuita por hora. Dez serviços trocando 500 GB por mês:

```bash
python3 -c 's=10*730*0.04; g=500*0.04; print(f"serviços US$ {s:.0f} + tráfego US$ {g:.0f} = US$ {s+g:.0f}")'
```

```text saída
serviços US$ 292 + tráfego US$ 20 = US$ 312
```

Compare com um ALB interno por serviço: dez deles ligados passam de US$ 240. Ou com **um** ALB interno e regras por caminho, que é mais barato que tudo, se todos estão na mesma rede.

```ramos
Quando ele compensa?
Um time, uma VPC, alguns serviços -> Não. ALB interno ou Service Connect do ECS
Muitos times e contas, serviço chamando serviço -> Sim
Quer identidade em cada chamada, sem gerir certificados -> Sim
Tráfego pesado entre duas redes, como cópia de banco -> Peering
```

> [!nao] E o App Mesh?
>
> O AWS App Mesh, a malha de serviços anterior, foi encerrado em 30 de setembro de 2026. O Lattice e o [Service Connect](/conceitos/service-connect-e-descoberta-de-servicos-no-ecs) são os caminhos indicados no lugar dele.

> [!atencao] Sem política, é uma porta aberta na empresa
>
> Com `auth_type = NONE`, qualquer servidor de qualquer VPC associada chama o serviço. O padrão do console facilita esquecer. Ligue o IAM no primeiro dia: acrescentar assinatura depois, em trinta programas, é um projeto.
