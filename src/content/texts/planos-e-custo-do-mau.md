> [!definicao]
>
> Você paga ao **Mau** pelo serviço de montar e cuidar, e à **AWS** pelas máquinas ligadas.

> [!analogia] Condomínio e luz
>
> O **condomínio** é fixo. A **conta de luz** depende dos aparelhos ligados, e vem de outra empresa. Quem esquece o ar ligado não reclama com o síndico.

```animacao
condominio-e-luz-mau
```

## Os planos

Valores do site em dezembro de 2026. O site mostrava promoção: confirme antes de assinar.

| Plano | Mês a mês | No anual, por mês | Limites |
| --- | --- | --- | --- |
| **Developer** | US$ 12 | US$ 7 | 1 aplicação, 1 banco, 100 deploys por dia |
| **Professional** | US$ 19 | US$ 8 | Projetos e aplicações sem limite |
| **Business** | US$ 35 | US$ 11 | Como o Professional, com recursos de empresa |

Há um período de teste no Developer.

## A conta da AWS

Os itens que costumam pesar em uma API pequena:

| Item | Por que cobra |
| --- | --- |
| O contêiner ligado | Por hora, dia e noite |
| O banco | Por hora, mais o espaço |
| O balanceador de carga | Por hora, mesmo sem visita |
| Tráfego de saída | Por GB |

Os números mudam por região. Faça a conta na calculadora da AWS com os itens que o painel mostrar.

## Não tome susto

1. Crie um **alerta de gasto** na AWS no primeiro dia.
2. Escolha o menor tamanho de máquina e de banco.
3. Apague o ambiente de teste quando terminar.
4. Olhe a fatura da AWS uma vez por semana no primeiro mês.

> [!sim] Compare o total
>
> Assinatura + contêiner + banco + balanceador. Só então compare com um VPS ou com a Square Cloud.

> [!nao] Cancelar o Mau e achar que acabou
>
> As máquinas continuam ligadas na AWS, cobrando. Apague os recursos **antes** de cancelar.

> [!atencao] Quando vale
>
> Se montar isso na AWS levaria dias do seu time, a assinatura se paga na primeira semana. Para estudar Nest, um lugar mais barato ensina o mesmo.
