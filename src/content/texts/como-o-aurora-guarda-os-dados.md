> [!definicao]
>
> O **Amazon Aurora** é um banco da AWS que fala a língua do PostgreSQL ou do MySQL. Por fora, seu código não nota a diferença. Por dentro, a parte que **guarda** foi separada da parte que **pensa**: todas as máquinas do banco usam um mesmo volume, espalhado por três [zonas](/conceitos/zonas-de-disponibilidade-na-aws).

> [!analogia] Seis cadernos em três bairros
>
> A Jandira não confia em um caderno só. Cada encomenda é ditada por telefone a **seis ajudantes**, dois em cada bairro. Quando **quatro** dizem "anotei", ela libera o cliente, sem esperar os dois mais lentos. Se um bairro inteiro ficar sem luz, sobram quatro cadernos, e a loja nem percebe.

```animacao
seis-cadernos-aws
```

## RDS e Aurora, lado a lado

| | RDS PostgreSQL | Aurora PostgreSQL |
|---|---|---|
| Disco | um por máquina | um volume dividido por todas |
| Cópias dos dados | uma, ou duas com Multi-AZ | seis, sempre |
| Réplica de leitura | recebe as mudanças e grava de novo | lê o mesmo volume |
| Atraso da réplica | de milissegundos a minutos | em geral, bem abaixo de 100 ms |
| Tamanho do disco | você escolhe e aumenta | cresce e **encolhe** sozinho |
| Máximo | 64 TiB por volume | 256 TiB nas versões novas |
| Você paga o disco | pelo que reservou | pelo que usou |

## Quatro de seis

A regra de "esperar por alguns, e não por todos" se chama **quórum**. O Aurora grava quando **4 de 6** cópias confirmam, e reconstrói o dado a partir de **3**. Por que esses números? Vamos testar todas as combinações de queda:

```py quorum.py
from itertools import combinations

copias = [f"{zona}{n}" for zona in "ABC" for n in (1, 2)]

def resultado(fora):
    vivas = len(copias) - len(fora)
    return "grava e lê" if vivas >= 4 else "só lê" if vivas == 3 else "para"

print("uma cópia perdida:        ", resultado(["A1"]))
print("uma zona inteira:         ", resultado(["A1", "A2"]))
print("uma zona e mais uma cópia:", resultado(["A1", "A2", "B1"]))
print("duas zonas:               ", resultado(["A1", "A2", "B1", "B2"]))

grupos = [set(g) for g in combinations(copias, 4)]
print("dois grupos de 4 sempre têm em comum pelo menos",
      min(len(a & b) for a in grupos for b in grupos), "cópias")
```

O resultado:

```text saída
uma cópia perdida:         grava e lê
uma zona inteira:          grava e lê
uma zona e mais uma cópia: só lê
duas zonas:                para
dois grupos de 4 sempre têm em comum pelo menos 2 cópias
```

A terceira linha é o motivo do desenho: perder uma zona **e** mais um disco ao mesmo tempo acontece, e ainda assim nada se perde. A última explica por que não há confusão: duas gravações seguidas sempre passam por cópias em comum, que sabem qual é a mais nova.

O volume é dividido em pedaços de 10 GB, cada um com as suas seis cópias. Um disco que morre é refeito a partir dos vizinhos em pouco tempo, porque só 10 GB precisam ser copiados de cada vez.

## O que isso muda no dia a dia

- **Gravação mais leve**: a máquina manda ao volume só o [diário de mudanças](/conceitos/wal), e não as páginas inteiras. Os detalhes estão em [o log é o banco](/conceitos/o-log-e-o-banco-por-dentro-do-aurora).
- **Troca rápida**: a réplica que assume não copia nada. Os dados já estão lá.
- **Ligar depois de uma queda** não exige reler um diário enorme.
- **Backup contínuo**, sem janela e sem pesar no banco, de 1 a 35 dias.
- **Clonar** um banco de 2 TB leva minutos. Veja [clones](/conceitos/endpoints-failover-e-clones-do-aurora).

Uma máquina só já tem as seis cópias **dos dados**. Mas a máquina que pensa é uma. Para não parar quando ela cai, ligue pelo menos uma réplica em outra zona.

## Quanto custa

São três contas: máquina, disco usado e leituras e gravações no volume.

```text Duas máquinas pequenas, 50 GB e 100 milhões de operações
duas máquinas                                 1.460 horas  US$    223,38
Aurora, guardar                                     50 GB  US$      9,50
Aurora, leitura e escrita em disco  100.000.000 operações  US$     28,00
------------------------------------------------------------------------
Total do mês                                               US$    260,88
```

```text RDS com Multi-AZ, para comparar
RDS PostgreSQL db.t4g.medium Multi-AZ  730 horas  US$    200,75
RDS, disco gp3 Multi-AZ                    50 GB  US$     21,90
---------------------------------------------------------------
Total do mês                                      US$    222,65
```

O Aurora tem a entrada mais cara: não existe `micro`, e cada operação conta. Ele devolve isso em leitura pesada, disco grande e troca rápida.

Há um segundo jeito de pagar, o **I/O-Optimized**: máquina e disco ficam mais caros, e as operações saem de graça. A documentação dá a régua: compensa quando as operações passam de **25%** da fatura do Aurora.

## Quando não usar

```ramos
O que descreve o seu caso?
Um banco pequeno e de uso constante -> RDS comum sai mais barato
Muita leitura, com picos -> Aurora com réplicas
Uso que some à noite -> Aurora Serverless
Precisa de Oracle ou SQL Server -> RDS
Extensão que o Aurora não tem -> RDS, ou banco próprio
```

> [!atencao] "Tem seis cópias, não preciso de backup"
>
> As seis cópias obedecem. Se alguém manda apagar a tabela, as seis apagam juntas. Elas protegem contra disco queimado. Contra engano, só o [backup](/conceitos/backups-e-restauracao-no-rds).
