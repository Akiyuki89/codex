> [!definicao]
>
> No sistema dividido, um cliente que dispara dez vezes mais chamadas deixa todos lentos. É o **vizinho barulhento**. E um cliente pode usar tanto que custa mais do que paga. Os dois problemas têm a mesma raiz: ninguém está medindo **por cliente**.

> [!analogia] O rodízio de pizza
>
> Uma mesa de quarenta pessoas chega às 20h e pede tudo ao mesmo tempo. Se o garçom atender **na ordem dos pedidos**, a mesa de dois espera uma hora. O bom garçom faz **rodízio entre mesas**. E o dono sabe quanto cada mesa comeu: o preço fixo foi calculado para quem come oito pedaços, e não trinta.

```animacao
rodizio-entre-mesas-aws
```

## O que acontece sem limite

Uma simulação: dez clientes, e um deles manda 900 trabalhos de uma vez. Cada trabalho leva um segundo, e há cinco atendentes.

```py vizinho.py
from collections import deque
import statistics

grande = [("grande", 0)] * 900
pequenos = [(f"c{i % 9}", i // 9) for i in range(90)]        # 9 clientes, 1 por segundo cada

def simular(justo):
    chegam = sorted(grande + pequenos, key=lambda t: t[1])
    filas, unica, espera = {}, deque(), {"grande": [], "pequenos": []}
    agora = 0
    while chegam or unica or any(filas.values()):
        while chegam and chegam[0][1] <= agora:
            t = chegam.pop(0)
            (filas.setdefault(t[0], deque()) if justo else unica).append(t)
        for _ in range(5):
            if justo:
                dono = next((d for d in list(filas) if filas[d]), None)
                if not dono: break
                t = filas[dono].popleft()
                filas[dono] = filas.pop(dono)                # vai para o fim do rodízio
            else:
                if not unica: break
                t = unica.popleft()
            espera["grande" if t[0] == "grande" else "pequenos"].append(agora - t[1])
        agora += 1
    return espera

for nome, justo in (("uma fila só", False), ("rodízio por cliente", True)):
    e = simular(justo)
    print(f"{nome:<21} espera típica: pequenos {statistics.median(e['pequenos']):>4.0f} s, grande {statistics.median(e['grande']):>4.0f} s")
```

```text simulação
uma fila só           espera típica: pequenos  184 s, grande   90 s
rodízio por cliente   espera típica: pequenos    5 s, grande  108 s
```

O cliente grande quase não perde, e os pequenos deixam de pagar por ele. No SQS, esse rodízio existe pronto: as [filas justas](/conceitos/filas-justas-um-cliente-nao-trava-os-outros-no-sqs).

## Três limites, e não um

| Limite | Protege | Onde |
|---|---|---|
| Chamadas por segundo | a API | [API Gateway](/conceitos/limites-chaves-e-planos-de-uso-no-api-gateway), ou contador no Valkey |
| Trabalhos ao mesmo tempo | o processamento | fila justa, ou simultaneidade por cliente |
| Tamanho: linhas, arquivos, página | o banco | no código, e um tempo máximo na consulta |

O terceiro é o esquecido. Uma única chamada que pede cinco anos de pedidos respeita os dois primeiros limites e derruba o banco.

## Quanto custa cada cliente

A fatura não sabe quem é "mercadinho-sol". Em recursos próprios, a etiqueta resolve. Nos divididos, escolha uma **medida** que acompanhe o gasto, e reparta:

| Camada | Medida que costuma servir |
|---|---|
| API | segundos de processamento, somados por cliente no log |
| Banco | tempo de consulta por cliente |
| Arquivos | bytes guardados |
| Entrega | bytes enviados |

```py repartir.py
CUSTO = {"api": 310.0, "banco": 420.0, "arquivos": 60.0}      # fatura do mês, exemplo
USO = {                                                        # proporção medida no log
    "rede-bom-preco": {"api": 61, "banco": 72, "arquivos": 40},
    "mercadinho-sol": {"api": 4, "banco": 2, "arquivos": 5},
    "emporio-lua": {"api": 9, "banco": 5, "arquivos": 35},
    "outros 197": {"api": 26, "banco": 21, "arquivos": 20},
}
PAGA = {"rede-bom-preco": 400, "mercadinho-sol": 30, "emporio-lua": 90, "outros 197": 3940}

print(f"{'cliente':<17}{'custa':>8}{'paga':>8}{'sobra':>9}")
for c, u in USO.items():
    custa = sum(CUSTO[k] * u[k] / 100 for k in CUSTO)
    print(f"{c:<17}{custa:>8.0f}{PAGA[c]:>8}{PAGA[c] - custa:>9.0f}")
total = sum(CUSTO.values())
print(f"{'total':<17}{total:>8.0f}{sum(PAGA.values()):>8}{sum(PAGA.values()) - total:>9.0f}")
```

```text números de exemplo, em dólares
cliente             custa    paga    sobra
rede-bom-preco        516     400     -116
mercadinho-sol         24      30        6
emporio-lua            70      90       20
outros 197            181    3940     3759
total                 790    4460     3670
```

No total, o negócio vai muito bem. Só que o **maior** cliente, o que todos comemoram, dá prejuízo. A média de quatro dólares por cliente escondia isso.

## O que fazer com o número

```ramos
O cliente custa mais do que paga?
Por causa de um relatório mal escrito -> conserte; o ganho é de todos
Porque usa muito mesmo -> plano por uso, ou um plano maior
Só neste mês -> observe; pode ser a carga inicial
Sempre, e por contrato -> dê a ele recursos próprios, e renegocie com o número na mão
```

## Um bom limite avisa

- Responda **429**, com `Retry-After` dizendo quando voltar.
- Mostre o uso na tela **antes** de acabar: "você usou 80%".
- Registre quem bateu no limite. É a melhor lista de clientes para o plano maior.
- Tenha um botão para aumentar por um dia, com registro de quem apertou.

> [!atencao] Limite novo em cliente antigo
>
> Ligar um limite de uma hora para outra derruba quem sempre usou mais. Comece **só medindo**: registre quem seria barrado por duas semanas. Depois avise essas empresas, ajuste os números e então ligue.
