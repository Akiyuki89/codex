> [!definicao]
>
> Um **SaaS** é um programa alugado pela internet. A empresa cliente assina, entra e usa, sem instalar nada. Por baixo, o mesmo sistema atende dezenas ou milhares de empresas ao mesmo tempo. Cada uma delas é um **inquilino**, em inglês *tenant*.

> [!analogia] O prédio de escritórios
>
> Construir uma casa para cada empresa custa caro e demora. O prédio divide o terreno, o elevador e a portaria entre todos. Cada empresa tem a **chave da sua sala**, e o crachá diz em qual andar a pessoa pode descer. O síndico cuida de um prédio só. Em troca, a porta entre duas salas precisa estar trancada **sempre**.

```animacao
predio-de-inquilinos-aws
```

## O caso

O sistema de pedidos da quitanda ficou bom, e outros mercadinhos pediram para usar. Agora ele é um produto:

- 200 empresas no primeiro ano, de uma loja a quarenta;
- dois planos, com limites diferentes;
- algumas querem usar o próprio endereço, `pedidos.mercadoa.example`;
- um vazamento entre empresas acaba com o produto.

## Três jeitos de dividir

| Jeito | Como é | Serve para |
|---|---|---|
| **Junto** (*pool*) | mesmo banco, mesmas tabelas, uma coluna diz de quem é | muitos clientes pequenos |
| **Separado** (*silo*) | um banco, ou uma conta AWS, por cliente | poucos clientes grandes, ou exigência em contrato |
| **Misto** (*bridge*) | o sistema é comum; só os dados de alguns ficam à parte | quem começou junto e ganhou um cliente enorme |

Com 200 mercadinhos, 200 bancos seriam 200 contas, 200 backups e 200 migrações a cada mudança de tabela. O projeto começa **junto**, e deixa a porta aberta para mudar um cliente de lugar.

## O desenho

```arvore
cloudfront/ # recebe o domínio de cada empresa, com o certificado dela
└── balanceador/ # interno, sem endereço público
    └── api/ # no ECS Fargate, a mesma para todas as empresas
        ├── cognito/ # o token diz quem é a pessoa e qual é a empresa
        ├── valkey/ # o limite de chamadas de cada plano
        ├── postgresql/ # uma coluna e uma regra separam as empresas
        └── fila-de-usos/ # a função de cobrança soma o que cada uma usou
```

## O caminho de um pedido

**Da tela ao banco**

```fluxo
Token | o Cognito assinou: pessoa 31, empresa A
Empresa ativa? | assinatura suspensa para aqui
Dentro do limite? | o plano básico faz 5 chamadas por segundo
Transação | abre dizendo ao banco: "sou a empresa A"
Regra do banco | toda linha de outra empresa fica invisível
Uso | o pedido criado entra na conta do mês
```

O número da empresa **nunca** vem do endereço, do corpo ou de um cabeçalho que o navegador preenche. Ele vem do token assinado. Se viesse do pedido, trocar um número abriria a sala do vizinho.

## As camadas contra vazamento

| Camada | O que segura | Se ela falhar |
|---|---|---|
| Token com a empresa | pessoa se passando por outra empresa | a assinatura não confere |
| Código com a empresa em toda consulta | o caso normal | alguém esquece um `WHERE` |
| Regra por linha no banco | o `WHERE` esquecido | resta o papel sem superpoderes |
| Chave do cache com a empresa | resposta guardada de outra empresa | teste automático com duas empresas |

A última linha merece atenção. Muitos vazamentos reais não passam pelo banco: saem de um **cache** cuja chave era `pedidos:hoje`, igual para todo mundo.

## Quando um cliente sai do prédio

```ramos
O que mudou nesse cliente?
Um cliente ocupa metade do banco -> dê a ele um banco próprio; a API escolhe a conexão pela empresa
O contrato exige dados separados -> banco próprio, ou conta AWS própria
Ele exige outro país -> uma cópia do sistema naquela região
Ele só quer o próprio domínio -> não precisa separar nada
```

Para isso ser possível, uma tabela pequena diz **onde mora** cada empresa. No começo, todas as linhas apontam para o mesmo banco.

## A conta

```text um mês, 200 empresas
2 cópias da API                           1.460 vCPU-hora  US$     81,32
Fargate, memória (ARM)                      2.920 GB-hora  US$     17,87
Application Load Balancer, ligado               730 horas  US$     24,82
Application Load Balancer, uso               730 LCU-hora  US$      8,03
RDS PostgreSQL db.t4g.medium Multi-AZ           730 horas  US$    200,75
RDS, disco gp3 Multi-AZ                            100 GB  US$     43,80
ElastiCache Valkey cache.t4g.small            1.460 horas  US$     71,25
acima do nível gratuito                    2.000 usuários  US$     30,00
CloudFront, pedidos HTTPS              20.000.000 pedidos  US$     44,00
CloudWatch Logs, receber                            20 GB  US$     18,00
------------------------------------------------------------------------
Total do mês                                               US$    539,84
```

Divida pelo número de empresas: esse é o **custo por cliente**, o número que decide se o plano de R$ 99 fecha a conta. Faltam aqui impostos, suporte e o tempo da equipe. Os preços são de janeiro de 2027.

## O que foi testado

A separação no banco, os limites e o fechamento do mês rodaram em PostgreSQL e Valkey de verdade, nesta máquina. Os domínios por cliente foram conferidos só na definição oficial da API e no plano do Terraform: o CloudFront não foi executado.

A seguir, a parede mais importante: [os dados separados no mesmo banco](/conceitos/saas-na-aws-dados-separados-no-mesmo-banco).

> [!atencao] O relatório da Bia também é uma porta
>
> O painel interno, que mostra todas as empresas, precisa de outro papel no banco e de outro login. Se a API dos clientes puder "ver tudo" com um parâmetro, um dia esse parâmetro vaza.
