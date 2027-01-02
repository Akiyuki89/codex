> [!definicao]
>
> **RTO** (*Recovery Time Objective*) é quanto tempo o sistema pode ficar parado. **RPO** (*Recovery Point Objective*) é quanto do trabalho recente pode se perder, também medido em tempo. Um olha para a frente da queda; o outro, para trás.

> [!analogia] O apagão no mercado
>
> Acabou a luz às 15h, e o computador do caixa queimou. A última cópia das vendas foi feita ao **meio-dia**: as três horas de vendas sumiram, e isso é o RPO. Um computador novo, ligado e com a cópia dentro, só às **17h**: as duas horas de porta fechada são o RTO. Copiar mais vezes melhora o primeiro. Ter um computador reserva melhora o segundo.

```animacao
apagao-no-mercado-aws
```

## Na linha do tempo

```text Uma queda às 15h
   12h              15h                      17h
    |----- RPO ------|--------- RTO ----------|
 última cópia      queda                  no ar de novo
   boa
```

São independentes. Um site de notícias pode aceitar perder um dia de dados (RPO grande) e não aceitar dez minutos fora (RTO pequeno). A folha de pagamento é o contrário: pode parar uma tarde, e não pode perder uma linha.

## De onde vem o RPO

O RPO não é uma configuração. É consequência de como você copia:

| Como copia | Perde até |
|---|---|
| Foto diária à noite | 24 horas |
| Foto a cada hora | 1 hora |
| [Backup contínuo do RDS](/conceitos/backups-e-restauracao-no-rds) | uns 5 minutos |
| Backup contínuo do DynamoDB (PITR) | segundos |
| Réplica assíncrona em outra região | o atraso dela, em geral 1 segundo |
| Gravação síncrona em duas zonas (Multi-AZ) | zero, para queda de zona |

A última linha engana: **zero para a máquina que queima**, e nada contra um `DELETE` errado. Cada tipo de desastre tem o seu RPO. Anote pelo menos dois: "perdi o lugar" e "estraguei os dados".

## De onde vem o RTO

O RTO é uma soma, e a parte técnica costuma ser a menor:

```py rto.py
import random
random.seed(11)

#          etapa                       mínimo e máximo, em minutos
ETAPAS = [("alguém percebe",                 2, 25),
          ("decide que é desastre",          5, 40),
          ("acha o roteiro e as senhas",     3, 30),
          ("restaura o banco",              35, 70),
          ("sobe os servidores",             8, 15),
          ("troca o DNS e confere",          5, 20)]

ensaios = [[random.triangular(a, b) for _, a, b in ETAPAS] for _ in range(10000)]
for i, (nome, *_) in enumerate(ETAPAS):
    print(f"{nome:28}{sum(e[i] for e in ensaios) / len(ensaios):6.0f} min")
totais = sorted(map(sum, ensaios))
print(f"{'em metade das vezes, até':28}{totais[5000]:6.0f} min")
print(f"{'em 95 de cada 100, até':28}{totais[9500]:6.0f} min")
```

```text simulação: as durações são chutes; troque pelas suas
alguém percebe                  13 min
decide que é desastre           22 min
acha o roteiro e as senhas      16 min
restaura o banco                53 min
sobe os servidores              12 min
troca o DNS e confere           13 min
em metade das vezes, até       129 min
em 95 de cada 100, até         150 min
```

Duas lições. Perto de 40% do tempo foi gente, e não máquina: perceber, decidir e procurar. E prometer a **média** é prometer errar metade das vezes. Prometa o número de 95%.

## O que encurta cada pedaço

| Pedaço | Encurta com |
|---|---|
| Perceber | alarme no que o cliente sente, testado [de fora](/conceitos/testes-automaticos-de-fora-com-synthetics) |
| Decidir | uma regra escrita: "passou de 15 minutos, troca", e o nome de quem decide |
| Achar o roteiro | uma página, com cópia fora da AWS |
| Restaurar | banco menor, ou réplica já ligada |
| Subir | [infraestrutura em código](/conceitos/aws-cloudformation), testada na outra região |
| Trocar o DNS | TTL curto e verificação de saúde |

## Medir na prática

Um RTO só existe depois de um [ensaio](/conceitos/dia-de-simulacao-ensaiar-o-desastre-na-aws) com cronômetro. Para o RPO, há um truque barato: um programa grava a hora atual em uma linha do banco a cada minuto. Ao restaurar, leia essa linha. A diferença entre ela e a hora da queda é o seu RPO **medido**.

> [!atencao] O RTO do banco não é o do sistema
>
> O fornecedor promete "restaura em 30 minutos", e todo mundo anota 30. Depois do banco, falta subir os servidores, recriar o cache, reprocessar filas e conferir os totais. O cliente só conta o fim. Escreva o RTO do **sistema**, do primeiro erro ao primeiro pedido pago.
