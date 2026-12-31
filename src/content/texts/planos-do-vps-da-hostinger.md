> [!definicao]
>
> Os planos se chamam **KVM**, seguido de um número. Muda o tamanho da máquina: processador, memória, disco e tráfego.

> [!analogia] O apartamento com desconto no primeiro contrato
>
> O aluguel é barato por dois anos. A placa mostra esse valor em letra grande. O **reajuste** está na letra pequena, e é com ele que você vai morar.

```animacao
aluguel-com-reajuste-vps
```

## Os planos

Preços por mês em dezembro de 2026, no contrato de 24 meses.

| Plano | Processador | Memória | Disco | Tráfego | Entrada | Renovação |
| --- | --- | --- | --- | --- | --- | --- |
| **KVM 1** | 1 vCPU | 4 GB | 50 GB | 4 TB | R$ 29,99 | R$ 59,99 |
| **KVM 2** | 2 vCPU | 8 GB | 100 GB | 8 TB | R$ 42,99 | R$ 77,99 |
| **KVM 4** | 4 vCPU | 16 GB | 200 GB | 16 TB | R$ 59,99 | R$ 149,99 |
| **KVM 8** | 8 vCPU | 32 GB | 400 GB | 32 TB | R$ 119,99 | R$ 259,99 |

## A conta de verdade

KVM 1, pagando 24 meses:

$$24 \cdot 29{,}99 = 719{,}76$$

Sai tudo de uma vez, no primeiro dia. Depois dos dois anos, a mesma máquina custa R$ 59,99 por mês. Contratos mais curtos têm mensalidade maior: a tela de compra mostra.

## Qual escolher

| Situação | Plano |
| --- | --- |
| Um projeto, com front, API e Postgres | KVM 1 |
| Três ou quatro projetos, ou build na própria máquina | KVM 2 |
| Banco grande, muitas pessoas ao mesmo tempo | KVM 4 |

O projeto Recados inteiro, parado, usa poucas centenas de MB. A folga serve para o Linux, o cache do banco e os picos.

## Pagos à parte

- Backup **diário**. O semanal já vem.
- O domínio, se você ainda não tem.

> [!sim] Comece no menor
>
> Subir de plano é um botão, sem reinstalar. Descer costuma dar trabalho.

> [!nao] Escolher o KVM 8 "para garantir"
>
> Você paga por dois anos uma máquina parada.

> [!atencao] Desligar não economiza
>
> O preço é fixo. VPS desligado no painel custa o mesmo.
