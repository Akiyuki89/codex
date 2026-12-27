> [!definicao]
>
> Com uma **reserva** ou um **savings plan**, você se compromete com um uso por **um ou três anos** e paga bem menos por hora.

> [!analogia] Assinatura do metrô
>
> O bilhete avulso custa mais. O **passe mensal** compensa para quem vai **todo dia**. Para quem vai às vezes, é dinheiro jogado fora. O segredo é saber quantos dias você **com certeza** vai.

```animacao
passe-do-metro
```

## Quanto vale

Uma VM `Standard_D2s_v6`, com Linux, na Brazil South (dez. 2026):

| Forma | Por hora | Desconto |
| --- | --- | --- |
| Avulso | US$ 0,161 | — |
| Savings plan, 1 ano | US$ 0,111 | 31% |
| Reserva, 1 ano | US$ 0,100 | 38% |
| Savings plan, 3 anos | US$ 0,074 | 54% |
| Reserva, 3 anos | US$ 0,063 | 61% |
| [Spot](/conceitos/spot-vms-no-azure), pode ser desligada | US$ 0,030 | 82% |

Uma reserva de **um ano** com 38% de desconto só compensa se a máquina ficar ligada mais de **62%** do tempo.

## Qual?

```ramos
Você sabe o que vai usar daqui a um ano?
Sim: este banco, nesta região -> Reserva
Sei que vou gastar, mas não em quê -> Savings plan
Não sei -> Nenhum, por enquanto
```

| | Reserva | Savings plan |
| --- | --- | --- |
| Compromisso | Uma quantidade de um tipo | **Dólares por hora** |
| Vale em | Um tipo, uma região | Várias regiões e serviços |
| Serve para | VMs, bancos, Redis, Cosmos DB e outros | Processamento; há um plano para bancos |
| Desistir | Reembolso, até US$ 50 mil em 12 meses | **Não dá** |

A reserva é um **desconto na fatura**. Ela não prende uma máquina, não liga nada e não garante lugar. Isso é a [reserva de capacidade](/conceitos/reserva-de-capacidade-no-azure).

## Quanto comprar

```fluxo
Desligar o que sobra e ajustar tamanhos
Olhar 30 a 60 dias de uso
Achar o piso: o que nunca desce
Cobrir de 60% a 80% desse piso
Rever a cada trimestre
```

> [!atencao] Reservar o desperdício
>
> Comprar três anos de uma máquina **quatro vezes maior** que o necessário não é economia. É contrato de desperdício. O ajuste vem **antes**.

## Licença que você já tem

O **Azure Hybrid Benefit** deixa usar licenças de Windows Server e SQL Server com *Software Assurance* no Azure. No Windows, tira da conta a parte da licença, que chega a passar de um terço do preço da VM.
