> [!definicao]
>
> O custo de migrar tem três partes: o **depois** (a fatura mensal da AWS), o **durante** (os dois sistemas ligados, mais o trabalho) e o **hoje**, sem o qual as outras duas não dizem nada.

> [!analogia] Dois aluguéis
>
> A família achou um apartamento mais barato. Fez a conta do aluguel novo contra o velho e comemorou. Esqueceu o caminhão, a pintura, e os dois meses em que pagou **os dois** porque a mudança atrasou. Ainda valeu a pena. Só que a economia começou no oitavo mês, e não no primeiro.

```animacao
dois-alugueis-aws
```

## O que entra no "hoje"

O servidor da quitanda "custa zero", porque já foi comprado. Não custa:

| Item | Por mês |
| --- | --- |
| Servidor de R$ 18.000, trocado a cada 4 anos | R$ 375 |
| Energia, ar-condicionado e nobreak | R$ 260 |
| Link de internet com endereço fixo | R$ 300 |
| Backup fora da loja | R$ 90 |
| Seis horas de alguém cuidando | R$ 600 |
| **Total** | **R$ 1.625** |

Os valores são do exemplo. Troque pelos seus. Falta ainda o que não cabe na tabela: quanto custa um sábado parado porque o disco queimou?

## O "depois"

Calcule pelo **uso**. O servidor tem 8 núcleos e 32 GB, e o pico do mês foi 18% de CPU e 5 GB de memória. Vai para uma máquina de 2 núcleos e 8 GB:

```text Conta do mês
EC2 t4g.large          730 horas  US$     78,26
Disco EBS gp3             100 GB  US$     15,20
Snapshot do EBS            60 GB  US$      4,08
Endereço IPv4 público  730 horas  US$      3,65
Saída para a internet      80 GB  US$     12,00
-----------------------------------------------
Total do mês                      US$    113,19
```

Estes são preços de São Paulo em 1º de janeiro de 2027, sem desconto e **sem imposto**. Nas faturas em reais emitidas no Brasil, os tributos entram por cima. Some uma folga de 15% a 20%: sempre há um item que ninguém previu.

Com compromisso de um ou três anos, a parte da máquina cai bastante. Só assuma compromisso **depois** de dois ou três meses medindo.

## O "durante"

A conta abaixo usa R$ 590 por mês na AWS, que são os US$ 113 com o dólar do exemplo a R$ 5,20.

```py bolha.py
antigo, novo = 1625, 590          # R$ por mês
trabalho = 6000                   # horas de gente, uma vez só
meses_em_dobro = 2

saldo, mes = -trabalho - novo * meses_em_dobro, meses_em_dobro
print(f"fim do mês {mes}: {saldo:>7} (trabalho feito, dois sistemas ligados)")
while saldo < 0:
    mes += 1
    saldo += antigo - novo
print(f"no mês {mes}, o projeto se pagou: saldo {saldo}")
print("em 24 meses:", -trabalho - novo * meses_em_dobro + (24 - meses_em_dobro) * (antigo - novo))

atraso = -trabalho - novo * 6
m = 6
while atraso < 0: m += 1; atraso += antigo - novo
print(f"se os dois ficarem ligados 6 meses, só se paga no mês {m}")
```

```bash
python3 bolha.py
```

```text saída
fim do mês 2:   -7180 (trabalho feito, dois sistemas ligados)
no mês 9, o projeto se pagou: saldo 65
em 24 meses: 15590
se os dois ficarem ligados 6 meses, só se paga no mês 16
```

Cada mês a mais com os dois sistemas ligados é dinheiro sem retorno. É o motivo para migrar **poucos de cada vez, até o fim**, em vez de todos pela metade. Chama-se bolha de migração.

## O que costuma faltar na conta

- **Transferência.** Entrar na AWS é de graça. O link da empresa durante semanas de cópia, não.
- **Ferramentas.** O [MGN](/conceitos/replicar-servidores-com-aws-mgn) tem 90 dias livres por servidor, mas os discos e servidores de replicação são cobrados desde o primeiro dia. O DMS cobra a máquina de replicação por hora.
- **Licenças.** Windows e SQL Server na AWS podem entrar por hora no preço da máquina. Licença antiga nem sempre pode ser levada.
- **NAT, logs e tráfego entre zonas**, os [três escondidos](/conceitos/custos-escondidos-nat-trafego-e-logs-na-aws).
- **Suporte.** Um plano pago é um percentual da fatura, com mínimo.
- **Aprender.** As primeiras semanas de qualquer time rendem menos.

## Ajuda para pagar

O **Migration Acceleration Program** (MAP) devolve parte do gasto em créditos, para projetos acima de certo tamanho, com um parceiro. Empresas novas podem pedir créditos pelo AWS Activate. Os valores e as condições mudam: pergunte antes de começar, porque depois não vale para trás.

```ramos
Vale a pena migrar?
Uso constante, máquina paga, time que sabe cuidar -> Talvez não. Refaça a conta na hora de trocar a máquina
Hospedagem compartilhada de R$ 40 que atende bem -> Não por dinheiro. A AWS não será mais barata
Picos grandes, como datas comemorativas -> Sim. Paga-se o pico só no dia
Servidor no fim da vida, sem backup testado -> Sim, mesmo empatando no preço
Contrato de data center vencendo em um ano -> Comece já. O prazo manda no projeto
```

> [!nao] Um número por sistema
>
> "A AWS custa 8 mil por mês" não ajuda ninguém. Etiquete os recursos por sistema desde o primeiro, e cada dono vê a própria parte.

> [!atencao] O alerta antes do primeiro servidor
>
> Crie o [aviso de orçamento](/conceitos/alertas-de-custo-com-aws-budgets) antes de migrar. Uma replicação esquecida ligada não dá erro: dá fatura.
