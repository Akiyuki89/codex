> [!definicao]
>
> Redundância protege de máquina quebrada. Não protege de um **pedido venenoso**, que derruba qualquer servidor que o receba: o cliente tenta de novo, cai em outro servidor, e derruba esse também. A defesa é limitar **até onde** um cliente alcança.

> [!analogia] Os porões do navio
>
> Um navio com um porão só afunda com um furo. Com **paredes** entre os porões, um alaga, e o navio segue. Agora imagine que cada carga viaja dividida em dois porões, sorteados. Para perder a sua carga inteira, os **dois** porões certos teriam de alagar.

```animacao
poroes-do-navio-aws
```

## Três desenhos, o mesmo desastre

Oito servidores. Um cliente envia algo que derruba todo servidor que atende.

```ramos
Quem cai junto com ele?
Todos atendem todos -> 100% dos clientes
Quatro grupos fixos de dois -> um quarto dos clientes
Dois servidores sorteados por cliente -> só quem recebeu exatamente a mesma dupla
```

## A conta

```py sorteio.py
import random
from itertools import combinations
from math import comb
random.seed(11)

def atingidos(servidores, por_cliente, clientes=20000):
    duplas = [frozenset(random.sample(range(servidores), por_cliente)) for _ in range(clientes)]
    mau = duplas[0]
    total = sum(d <= mau for d in duplas[1:])            # perdeu todos os seus servidores
    parte = sum(bool(d & mau) and not d <= mau for d in duplas[1:])
    return 100 * total / clientes, 100 * parte / clientes

print(f"{'servidores':>11}{'por cliente':>13}{'combinações':>13}{'caem':>9}{'perdem parte':>14}")
for s, p in ((8, 2), (16, 4), (100, 5)):
    t, m = atingidos(s, p)
    print(f"{s:>11}{p:>13}{comb(s, p):>13,}{t:>8.2f}%{m:>13.1f}%".replace(",", "."))
```

```text simulação com 20 mil clientes
 servidores  por cliente  combinações     caem  perdem parte
          8            2           28    3.66%         42.3%
         16            4        1.820    0.04%         72.7%
        100            5   75.287.520    0.00%         23.4%
```

Com cem servidores e cinco por cliente, há mais de **75 milhões** de combinações, e praticamente ninguém divide a mesma com o cliente ruim. Os que dividem **um** servidor com ele têm outros quatro, e um cliente bem escrito tenta o próximo.

A AWS usa isso no Route 53: cada zona recebe quatro servidores de nomes, sorteados entre muitos.

## O que precisa existir para funcionar

- O cliente (ou o balanceador) **tenta outro** do grupo quando um falha.
- As tentativas têm limite, e espera entre elas.
- Cada grupo aguenta perder um.

Sem a primeira, o embaralhamento só muda quem sofre.

## Células: o sistema inteiro, várias vezes

Embaralhar serve para servidores sem estado. Com banco no meio, usa-se a **célula**: aplicação, fila e banco, completos, para uma parte dos clientes.

```arvore
entrada/
└── roteador/ # só sabe em que célula mora cada cliente
    ├── celula-1/ # aplicação, fila e banco
    ├── celula-2/
    ├── celula-3/
    └── celula-interna/ # o próprio time usa; recebe mudanças primeiro
```

Três regras:

- **Nada compartilhado** entre células. Um cache comum junta todas de novo.
- **Tamanho máximo fixo.** Encheu, cria-se outra. Assim, você testou o maior tamanho que vai existir.
- **Roteador mínimo.** Ele é a única peça comum, e portanto a única que derruba todos. Quanto menos ele fizer, melhor.

## A publicação também se divide

Mude a célula interna, espere. Mude uma pequena, espere. Só depois as outras. Um defeito novo atinge 5% das pessoas por meia hora, e não todas.

## Quanto custa

| | Um sistema | Oito células |
|---|---|---|
| Folga ociosa | uma vez | em cada célula |
| Publicar | uma vez | oito, por automação |
| Relatório de todos os clientes | uma consulta | juntar oito |
| Mudar um cliente de lugar | não existe | precisa de ferramenta |
| Pior dia | todos fora | 12,5% fora |

```ramos
Preciso de células?
Menos de mil clientes, um time -> não; use limites por cliente
Uma hora fora do ar custa mais que um ano da folga -> comece a planejar
Um banco chegou ao maior tamanho que existe -> você já precisa
Só quer parecer a Amazon -> não
```

## Comece pela chave

Você pode não precisar de células hoje. Ponha o número do cliente em **toda** tabela, mensagem e registro, e guarde em um lugar onde ele mora. Com isso, a divisão é um projeto. Sem isso, é uma reescrita.

> [!atencao] A peça comum esquecida
>
> Há oito células perfeitas, e todas leem a mesma tabela de configuração, usam o mesmo serviço de login e recebem a publicação na mesma hora. O raio do desastre é o da peça **mais** compartilhada. Desenhe as setas que saem das células, e procure onde elas se encontram.
