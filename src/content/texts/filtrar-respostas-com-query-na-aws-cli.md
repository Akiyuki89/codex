> [!definicao]
>
> `--query` é a opção da AWS CLI que **recorta a resposta**. Você descreve o caminho até o campo, e a tela mostra só ele. A linguagem do recorte se chama **JMESPath** e vale para todos os serviços.

> [!analogia] A peneira e a encomenda
>
> A Jandira precisa de morangos grandes. Ela pode pedir ao produtor **só os grandes**: o caminhão já vem menor. Ou recebe tudo e passa na **peneira** do balcão: dá o mesmo resultado, mas o caminhão veio cheio. A AWS tem os dois jeitos, e dá para usar juntos.

```animacao
peneira-da-feira-aws
```

## O tamanho do problema

Três servidores de exemplo, com nome e ambiente nas etiquetas:

```bash
aws ec2 describe-instances | wc -l
```

```text linhas na resposta inteira
368
```

Ninguém lê isso. Com um recorte:

```bash
aws ec2 describe-instances --output table --query \
  "Reservations[].Instances[].{nome: Tags[?Key=='Name'] | [0].Value, tipo: InstanceType, estado: State.Name}"
```

```text saída
----------------------------------------
|           DescribeInstances          |
+---------+-------------+--------------+
| estado  |    nome     |    tipo      |
+---------+-------------+--------------+
|  running|  loja-1     |  t4g.small   |
|  running|  loja-2     |  t4g.medium  |
|  stopped|  teste-rui  |  t3.large    |
+---------+-------------+--------------+
```

(As máquinas são de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

## Ler a expressão em pedaços

Comece sempre vendo a forma da resposta, e desça um degrau por vez:

```arvore
resposta
└── Reservations[] # uma lista; os colchetes vazios percorrem todos
    └── Instances[] # outra lista, dentro de cada reserva
        ├── InstanceId # um texto
        ├── InstanceType
        ├── State # um objeto
        │   └── Name # chega-se com ponto: State.Name
        └── Tags[] # lista de pares Key e Value
```

| Escrevo | Recebo |
|---|---|
| `Lista[].Campo` | o campo de todos os itens |
| `Lista[0]` | o primeiro |
| `Lista[?Campo=='x']` | só os itens em que o campo vale x |
| `Lista[].[A, B]` | duas colunas, sem nome |
| `Lista[].{a: A, b: B}` | duas colunas, com nome |
| `expressão \| [0]` | para o que veio antes e pega o primeiro do resultado |

## Os casos do dia a dia

```bash
q(){ aws ec2 describe-instances --output text --query "$1"; }

echo "ligadas:";  q "Reservations[].Instances[] | [?State.Name=='running'].InstanceType"
echo "familia:";  q "Reservations[].Instances[] | [?starts_with(InstanceType, 't4g')] | length(@)"
echo "em ordem:"; q "sort_by(Reservations[].Instances[], &InstanceType)[].[InstanceType, State.Name]"
```

```text saída
ligadas:
t4g.small	t4g.medium
familia:
2
em ordem:
t3.large	stopped
t4g.medium	running
t4g.small	running
```

O `&` diz "ordene por este campo", e `@` é "o que chegou até aqui". Outras funções úteis: `contains`, `max_by`, `join` e `not_null`.

O formato `text` com uma coluna só é o que se entrega a outro comando:

```bash trecho
for id in $(aws ec2 describe-instances --output text --query "…InstanceId"); do
  echo "$id"
done
```

## Pedir menos, em vez de cortar depois

`--query` roda no **seu computador**: a resposta inteira já viajou. Em uma conta com milhares de itens, peça menos com `--filters`, que roda **na AWS**:

```bash
aws ec2 describe-instances \
  --filters Name=tag:ambiente,Values=producao Name=instance-state-name,Values=running \
  --query 'length(Reservations[].Instances[])'
```

```text saída
2
```

| | `--filters` | `--query` |
|---|---|---|
| Onde roda | na AWS | no seu terminal |
| Tráfego e tempo | menores | iguais aos da resposta cheia |
| Nomes | próprios de cada serviço | os do JSON da resposta |
| Existe em todo comando | não | sim |

## Os três erros

**As aspas.** O texto comparado vai entre aspas simples. Sem elas, a CLI procura um **campo** com aquele nome, não acha, e devolve vazio sem reclamar:

```bash
aws ec2 describe-instances --output json \
  --query "Reservations[].Instances[?State.Name==running][].InstanceId"
```

```json saída
[]
```

**A lista dentro da lista.** Depois de um `[?…]`, acrescente `[]` ou `|` para juntar tudo. Sem isso, cada reserva vira uma lista separada, e `[0]` pega o primeiro de **cada uma**.

**A página.** Com `--output text`, a expressão roda **uma vez por página** da resposta. Com `json`, roda uma vez sobre tudo. Um `length(…)` em formato texto pode imprimir vários números, um por página. Para contar, use `json`.

## Quando parar

Quando a expressão passa de uma linha, mude de ferramenta: `jq` no terminal ou um programa com [Boto3](/conceitos/sdk-para-python-boto3-na-aws). Para procurar recursos em todas as regiões e contas, há o Resource Explorer e a consulta em SQL do AWS Config.

> [!atencao] O vazio que parece resposta
>
> Um campo escrito errado não dá erro: volta `None`, `null` ou nada. O roteiro segue e chama `terminate-instances --instance-ids None`, ou pior, age sobre a lista errada. Antes de usar o resultado, confira: `[ -n "$id" ] && [ "$id" != None ] || exit 1`.
