> [!definicao]
>
> Este projeto põe **doze serviços**, de cinco times, em um cluster do [EKS](/conceitos/amazon-eks), o Kubernetes gerenciado da AWS. O desafio aqui não é criar o cluster. É fazer com que cinco times publiquem todo dia sem se atrapalhar.

> [!analogia] O mercado municipal
>
> Cada feirante cuida da própria banca. Mas a **energia**, a **limpeza**, o **horário** e a regra do extintor são do mercado. O feirante novo recebe uma banca pronta, no tamanho padrão, e só escolhe o que vende. Sem essas regras, cada um puxaria o próprio fio de luz.

```animacao
mercado-municipal-aws
```

## O caso

A quitanda virou uma rede com 40 lojas:

- 12 serviços: pedidos, estoque, pagamentos, entregas e outros oito;
- 5 times, com umas 15 publicações por dia;
- 900 pedidos por segundo no pico de sexta à noite, e 30 de madrugada;
- na sexta passada, um serviço comeu toda a memória da máquina, e derrubou três vizinhos.

## Precisa mesmo ser Kubernetes?

```ramos
Qual é o seu tamanho?
Até três ou quatro serviços, um time -> ECS Fargate; o EKS daria mais trabalho que resultado
Muitos serviços, e ferramentas prontas do mundo Kubernetes -> EKS
O mesmo sistema também roda fora da AWS -> EKS, pelo formato comum
Ninguém do time conhece Kubernetes -> comece no ECS e volte aqui quando doer
```

O custo que assusta não é o do cluster, de 73 dólares por mês. É o das **pessoas**: alguém precisa atualizar a versão três vezes por ano, olhar os complementos e ajudar os times. Com cinco times, esse trabalho se paga. Com um, não.

## O desenho

**Do código ao cliente**

```fluxo
Time | muda o código e a linha da versão
GitHub Actions | testa, monta a imagem e envia ao ECR
Argo CD | vê a mudança no Git e iguala o cluster
EKS Auto Mode | arruma lugar; se faltar máquina, cria uma
Balanceador | manda gente só para a cópia que está pronta
```

```arvore
quitanda-cluster/ # o repositório que manda no cluster
├── carta/ # o molde: publicação, escala, proteção e rede
├── servicos/
│   ├── pedidos/producao.yaml # dez linhas, do time de vendas
│   └── estoque/producao.yaml # cinco linhas, do time do galpão
├── argo/servicos.yaml # uma regra que cria uma aplicação por pasta
└── infra/ # o cluster e as permissões, em Terraform
```

## As decisões

| Pergunta | Escolha | Por quê |
|---|---|---|
| Um cluster por time? | um por **ambiente** | dez clusters para atualizar não deixam ninguém dormir |
| Quem cuida das máquinas? | Auto Mode | a AWS cria, corrige e troca; custa cerca de 12% a mais na máquina |
| Cada time escreve os seus YAML? | não, um **molde** comum | a regra de segurança fica em um lugar só |
| Permissão da máquina ou do serviço? | do serviço, com Pod Identity | o pod de pedidos não lê a fila do estoque |
| Malha de serviços (Istio)? | ainda não | as regras de rede nativas resolvem o que pedimos hoje |
| Banco dentro do cluster? | não | RDS e DynamoDB fazem isso melhor, e o cluster fica descartável |

A última linha vale ouro às 3 da manhã. Se nada insubstituível mora no cluster, criar outro e apontar o Git para ele é uma saída de verdade.

## A conta

```text um mês, com a folga do pico
EKS, cluster                            730 horas  US$     73,00
cinco máquinas, em média              3.650 horas  US$    474,86
Disco EBS gp3                              400 GB  US$     60,80
Application Load Balancer, ligado       730 horas  US$     24,82
Application Load Balancer, uso     2.190 LCU-hora  US$     24,09
NAT Gateway, ligado                   2.190 horas  US$    203,67
NAT Gateway, tráfego                       200 GB  US$     18,60
ECR, imagens                                40 GB  US$      4,00
CloudWatch Logs, receber                   100 GB  US$     90,00
----------------------------------------------------------------
Total do mês                                       US$    973,85
```

Some uns 12% sobre as máquinas pelo Auto Mode. As máquinas são a média do mês: à noite são três, e na sexta passam de dez. Um compromisso de uso (Savings Plan) para as três que nunca desligam baixa essa linha. Preços de janeiro de 2027.

Os registros custam quase como uma máquina. É comum, e é o primeiro lugar onde cortar: um serviço que escreve uma linha por chamada, a 900 chamadas por segundo, enche a fatura sozinho.

## O que foi testado

O Terraform planeja 25 recursos. O molde foi montado e conferido com o Helm, e as regras de recusa também. Nenhum cluster foi criado: o comportamento do Auto Mode vem da documentação.

Comece pelo [cluster com Terraform](/conceitos/servicos-no-eks-o-cluster-com-terraform).

> [!atencao] Microsserviço não é meta
>
> Doze serviços têm doze publicações, doze painéis e chamadas que falham no meio. Se um time só cuida de todos, um programa maior e bem dividido por dentro dá menos trabalho. Separe quando **times** diferentes se atrapalham.
