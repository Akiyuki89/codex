> [!definicao]
>
> O **AWS Trusted Advisor** olha a configuração da conta e compara com uma lista de conferências: disco esquecido, porta aberta para o mundo, conta sem segunda etapa no login, limite quase cheio. Cada item vem com uma cor e com a lista de recursos.

> [!analogia] O bilhete do mecânico
>
> Você leva o carro para trocar o óleo. Na volta há um **bilhete** no painel: "pneu traseiro gasto, lâmpada queimada, correia com 80 mil km". O mecânico não trocou nada sem pedir. Ele também não sabe que você vai vender o carro mês que vem. O bilhete vale muito, e a decisão continua no seu bolso.

```animacao
bilhete-do-mecanico-aws
```

## As categorias

| Categoria | Exemplo de conferência |
|---|---|
| Custo | IP fixo sem uso, disco quase parado, NAT Gateway parado |
| Segurança | porta aberta, segunda etapa do root, linguagem da Lambda aposentada |
| Tolerância a falhas | banco sem cópia, tudo em uma zona |
| Desempenho | disco no limite, função com memória demais |
| Limites de serviço | mais de 80% de uma [cota](/conceitos/o-que-sao-as-cotas-na-aws) |
| Excelência operacional | registros desligados, sem prazo de guarda |

## O que cada plano vê

| | Basic | Business Support+ ou acima |
|---|---|---|
| Limites de serviço | todos | todos |
| Segurança e tolerância a falhas | algumas | todas |
| Custo e desempenho | não | sim |
| Atualização | você clica em *Refresh* | automática |
| API e avisos pelo EventBridge | não | sim |

O Developer e o Business antigos saíram de linha em 1º de janeiro de 2027. O degrau de entrada agora é o **Business Support+**, a partir de US$ 29 por mês por conta, conforme a página da própria ferramenta. O resto está em [planos de suporte](/conceitos/planos-de-suporte-na-aws).

## Fazer algumas em casa

Sem plano pago, dá para conferir o essencial com a CLI. Este roteiro olha três coisas que aparecem em quase toda conta:

```bash revisao.sh
echo "IPs fixos sem uso:"
aws ec2 describe-addresses --query 'length(Addresses[?AssociationId==null])'

echo "discos soltos, em GB:"
aws ec2 describe-volumes --filters Name=status,Values=available --query 'sum(Volumes[].Size)'

echo "firewalls com porta aberta ao mundo:"
aws ec2 describe-security-groups --filters Name=ip-permission.cidr,Values=0.0.0.0/0 \
  --query 'SecurityGroups[].[GroupName,IpPermissions[0].FromPort]' --output text

echo "grupos de log sem prazo:"
aws logs describe-log-groups --query 'logGroups[?retentionInDays==null].logGroupName' --output text
```

```text em uma conta de exemplo, no emulador
IPs fixos sem uso:
1
discos soltos, em GB:
100
firewalls com porta aberta ao mundo:
banco-provisorio	5432
grupos de log sem prazo:
/quitanda/antigo
```

Um banco de dados aberto para a internet inteira, com o nome "provisório". É o achado mais comum e o mais caro.

O que os dois primeiros custam parados:

```text por mês, em São Paulo
um IP sem uso             730 horas  US$      3,65
um disco solto de 100 GB     100 GB  US$     15,20
--------------------------------------------------
Total do mês                         US$     18,85
```

## Ler sem se enganar

- **Verde não é seguro.** Verde quer dizer que nenhuma das conferências falhou. Elas não leem o seu código nem sabem quem deveria ter acesso.
- **Conferências têm alcance pequeno.** A de "balanceador parado", por exemplo, só olha o modelo clássico, conforme a documentação. Um Application Load Balancer esquecido não aparece ali.
- **Máquina pequena de propósito.** "Uso abaixo de 10%" pode ser a cópia que só trabalha quando a outra cai.
- **Economia estimada** é por item. Duas sugestões sobre a mesma máquina não se somam.

Um item que você analisou e aceitou pode ser **excluído** da conta do total. Escreva o motivo em algum lugar: daqui a seis meses ninguém lembra.

## Não está sozinho

```ramos
O que você quer saber?
Este servidor está do tamanho certo? -> Compute Optimizer, que lê semanas de uso
Onde está o desperdício da organização? -> Cost Optimization Hub
Esta configuração segue a regra da empresa? -> AWS Config
Minha conta atende a um padrão de segurança? -> Security Hub
Uma visão geral, em dez minutos -> Trusted Advisor
```

Parte dos itens de custo do Trusted Advisor vem do Compute Optimizer, que precisa ser ativado uma vez, sem custo no modo básico.

## Uma rotina que funciona

1. Toda segunda, dez minutos, uma pessoa com nome.
2. Vermelho de segurança vira tarefa do dia.
3. Dinheiro: os três maiores, e só eles.
4. O que se repete três semanas vira **regra automática**, e sai da lista de gente.

> [!atencao] Desligar porque estava na lista
>
> "Disco sem uso há 30 dias" pode ser a única cópia dos pedidos de 2025. Antes de apagar, tire um snapshot, ponha uma etiqueta com a data e espere duas semanas. Um snapshot custa menos da metade do disco. O arrependimento não tem tabela de preço.
