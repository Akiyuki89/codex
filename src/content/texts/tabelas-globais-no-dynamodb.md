> [!definicao]
>
> Uma **tabela global** é a mesma tabela em duas ou mais [regiões](/conceitos/regioes-da-aws). Cada região **lê e grava** na cópia local, e o DynamoDB leva as mudanças para as outras. Se uma região cai, o sistema continua na outra, sem promover nada.

> [!analogia] As duas agendas do casal
>
> O Rui e a Carla têm **agendas iguais**, uma em cada trabalho. Quando um anota, manda mensagem, e o outro copia. Funciona bem. Até o dia em que, no mesmo minuto, ele marca dentista às 15h e ela marca reunião às 15h. Fica o que foi escrito **por último**. O outro compromisso some, e ninguém avisa.

```animacao
agendas-do-casal-aws
```

## Criar

```bash
aws dynamodb update-table --table-name pedidos \
  --replica-updates '[{"Create": {"RegionName": "us-east-1"}}]'
```

A tabela precisa estar no modo sob demanda ou com ajuste automático. A cópia inicial leva minutos ou horas, conforme o tamanho, com a tabela no ar. O comando é para a sua conta.

## Dois modos, escolhidos na criação

| | Eventual (MREC), o padrão | Forte (MRSC) |
|---|---|---|
| Quando a gravação responde | assim que grava na região local | depois que **outra região** também gravou |
| Atraso da cópia | em geral, até 1 segundo | nenhum para quem pede leitura forte |
| Dois gravam juntos | vence a última | a segunda recebe `ReplicatedWriteConflictException` |
| Regiões | duas ou mais, à escolha | exatamente três, de uma lista |
| [Transações](/conceitos/transacoes-no-dynamodb) | valem na região onde foram feitas | não aceita |
| [TTL](/conceitos/streams-e-ttl-no-dynamodb) | aceita | não aceita |
| O que se perde se a região cair | o que não tinha sido copiado | nada do que foi confirmado |

Não dá para trocar de modo depois. Na lista de regiões do modo forte, em janeiro de 2027, São Paulo **não** estava. Ela cresce aos poucos: confira na documentação.

## A última gravação vence o item inteiro

Este pequeno modelo repete a regra do modo eventual: duas regiões partem do mesmo estoque, e cada uma vende sem saber da outra.

```py conflito.py
def juntar(a, b):
    return a if a["quando"] > b["quando"] else b   # vale o item INTEIRO mais novo

inicio = {"estoque": 10, "preco": 65, "quando": 0}

sao_paulo = {**inicio, "estoque": inicio["estoque"] - 3, "quando": 101}   # vendeu 3
virginia  = {**inicio, "preco": 59, "quando": 102}                        # mudou o preço

print("depois de sincronizar:", juntar(sao_paulo, virginia))
```

O resultado:

```text saída
depois de sincronizar: {'estoque': 10, 'preco': 59, 'quando': 102}
```

O estoque voltou para **10**, e três vendas sumiram da conta. Repare que as duas mexeram em campos **diferentes**. Não adianta: a comparação é do item, e não do campo.

Uma [condição](/conceitos/escrita-condicional-e-trava-otimista-no-dynamodb) não salva, porque cada região confere a cópia **dela**.

## Três desenhos que evitam o conflito

| Desenho | Como funciona |
|---|---|
| Uma região grava | as outras só leem; troca-se a que grava no desastre |
| Cada cliente tem uma casa | a Ana sempre grava em São Paulo, o John na Virgínia |
| Só acrescentar | em vez de mudar o saldo, grave um item novo por movimento, e some |

O segundo é o mais usado. O terceiro é o mais seguro, quando o negócio permite: dois itens diferentes nunca brigam.

## Quanto custa

Cada gravação é cobrada **em cada região**, mais o tráfego entre elas. Duas regiões, com preço de São Paulo nas duas:

```text 5 milhões de gravações por mês, com 20 GB em cada lado
gravações nas duas       10.000.000 escritas  US$      9,38
guardar nas duas                       40 GB  US$     15,00
mudanças copiadas, 5 GB                 5 GB  US$      0,69
-----------------------------------------------------------
Total do mês                                  US$     25,07
```

O preço por gravação na Virgínia é menor. Use a conta como teto.

## Quando não usar

- Para **não perder dados** por engano: um `DELETE` errado é copiado em um segundo. Contra isso, [voltar no tempo](/conceitos/backup-restauracao-e-exportacao-no-dynamodb).
- Para sobreviver à queda de uma **zona**: toda tabela já fica em três.
- Quando a aplicação só existe em uma região. Banco em duas e servidor em uma não salva ninguém.

> [!atencao] Contador em tabela global
>
> `ADD visitas :um` nas duas regiões parece seguro, porque a soma é feita pelo banco. Cada região soma na própria cópia e depois uma **atropela** a outra. Tenha um contador por região, `visitas#sp` e `visitas#va`, e some na leitura.
