> [!definicao]
>
> **Alta disponibilidade** é continuar atendendo quando uma parte falha. No Google Cloud, isso quer dizer, quase sempre, espalhar em **três zonas** da mesma região.

> [!analogia] O avião e os motores
>
> Um avião grande voa com **um motor a menos**. Não porque motor não falha, mas porque foi desenhado **contando** que um vai falhar. E os dois não bebem do **mesmo tanque**: senão, seriam um só, com duas hélices.

```animacao
motores-do-aviao
```

## O que já vem pronto

| Serviço | Sobrevive a uma zona? |
| --- | --- |
| Cloud Run, Pub/Sub, Cloud Storage, BigQuery | **Sim**, sem fazer nada |
| Balanceador de aplicação | **Sim** |
| GKE | **Sim**, se o cluster é regional |
| VMs | Só com um [grupo gerenciado](/conceitos/managed-instance-groups) **regional** |
| Cloud SQL | Só com `availability_type = "REGIONAL"` |
| Memorystore | Só com réplica em outra zona |
| Disco | Só o disco **regional** |
| Um IP e uma VM, sem grupo | **Não** |

## A conta da corrente

Se tudo precisa funcionar ao mesmo tempo, as chances se **multiplicam**:

| Peças em fila | Resultado |
| --- | --- |
| Balanceador 99,99% × API 99,95% × banco 99,95% | **99,89%**, ou 48 minutos por mês |
| Mais um pagamento externo de 99,5% | **99,39%**, ou 4 horas e 23 minutos |

O fornecedor de fora virou o elo fraco. A saída não é trocá-lo, e sim **não depender dele na hora**: aceite o pedido, guarde em uma fila e cobre em seguida.

## A folga

Com três zonas a 60% de uso, uma some e as outras duas vão a **90%**. Aguentam. A 80%, iriam a **120%**: caem em seguida.

**Quando uma zona some**

```fluxo
O balanceador para de mandar para ela
As outras duas recebem 50% a mais de tráfego
O grupo pede máquinas novas
As máquinas chegam, se houver no estoque da zona
```

O último passo não é garantido: no dia da queda, **todo mundo** pede ao mesmo tempo. A folga já ligada é a única certa. Para o que não pode falhar, uma **reserva** de capacidade guarda máquinas no seu nome, e cobra por elas.

## O programa precisa ajudar

- **Desligue com calma**: ao receber `SIGTERM`, termine o que começou.
- **Tempo limite** em toda chamada, menor que o de quem chamou você.
- **Tente de novo** com intervalos crescentes e um pouco de sorteio.
- **Não guarde nada** na máquina que não possa sumir.
- **Funcione pela metade**: sem recomendações, a loja ainda vende.

> [!nao] Verificação de saúde que olha o banco
>
> O banco pisca, **todas** as cópias dizem "estou doente", e o balanceador tira todas do ar. Um soluço de cinco segundos vira uma queda total. A verificação responde pela **própria** cópia.

> [!dominio]
>
> Duas regiões ativas ao mesmo tempo parece o próximo passo natural, e é um salto: os dados precisam existir nas duas, e alguém tem de decidir o que fazer quando discordam. Antes disso, veja quantos minutos do ano passado vieram de **publicação** e de **erro humano**. Costuma ser quase tudo, e outra região não resolve nenhum dos dois.
