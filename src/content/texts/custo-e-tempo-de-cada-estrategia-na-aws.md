> [!definicao]
>
> As quatro estratégias formam uma **escada**: em cada degrau, mais coisas ficam ligadas do outro lado, a conta sobe e o tempo de volta cai. Este artigo põe a mesma loja nos quatro degraus.

> [!analogia] O carro quebrou
>
> Você precisa chegar ao trabalho. Com o cartão do **ônibus** no bolso, chega em duas horas. Com uma **bicicleta na garagem**, em quarenta minutos, depois de encher o pneu. Com um **segundo carro** parado na rua, em quinze. Com o **vizinho já indo** para o mesmo lugar todo dia, você nem se atrasa. Cada opção custa mais por mês, mesmo nos meses em que nada quebra.

```animacao
carro-quebrado-aws
```

## A mesma loja, quatro contas

A loja tem um banco de 100 GB, 200 GB de arquivos e seis cópias do programa. Cada linha mostra o que se paga **a mais** pela segunda região.

```text por mês, com preços de São Paulo de 1º de janeiro de 2027
Backup & Restore   US$   22,24
Pilot Light        US$  139,79
Warm Standby       US$  219,71
Multi-Site         US$  458,82
```

Na Virgínia quase tudo custa menos, e a conta real fica abaixo disso. O suporte, as pessoas e as horas de ensaio não estão aí.

## O mesmo desastre, quatro relógios

Às 15h, São Paulo para. Uma simulação soma as etapas de cada estratégia, cada uma com uma faixa de duração. As faixas são **suposições** para esta loja: troque pelas do seu ensaio.

```py relogio.py
import random
random.seed(1)

PERCEBER, DECIDIR = (3, 12), (5, 25)
PLANO = {
  "Backup & Restore": [PERCEBER, DECIDIR, (20, 60), (40, 150), (10, 40), (5, 15)],   # infra, banco, programas, DNS
  "Pilot Light":      [PERCEBER, DECIDIR, (5, 15), (5, 15), (5, 15)],                # promover, ligar, DNS
  "Warm Standby":     [PERCEBER, DECIDIR, (5, 10), (1, 3)],                          # promover, DNS
  "Multi-Site":       [(1, 3)],                                                      # o tráfego desvia sozinho
}
PERDE = {"Backup & Restore": "minutos a 24 h", "Pilot Light": "segundos",
         "Warm Standby": "segundos", "Multi-Site": "segundos ou zero"}

def h(m): return f"{m:.0f} min" if m < 90 else f"{m / 60:.1f} h".replace(".", ",")
print(f"{'':18}{'metade até':>12}{'95% até':>10}   dado perdido")
for nome, etapas in PLANO.items():
    t = sorted(sum(random.uniform(*e) for e in etapas) for _ in range(20000))
    print(f"{nome:18}{h(t[10000]):>12}{h(t[19000]):>10}   {PERDE[nome]}")
```

```text simulação
                    metade até   95% até   dado perdido
Backup & Restore         3,2 h     4,2 h   minutos a 24 h
Pilot Light             53 min    66 min   segundos
Warm Standby            32 min    43 min   segundos
Multi-Site               2 min     3 min   segundos ou zero
```

Veja de onde vem o tempo na *Warm Standby*: a técnica leva uns dez minutos, e **perceber e decidir** levam o dobro. Pagar por servidores ligados e deixar a decisão para uma reunião é desperdício. Uma regra escrita ("15 minutos sem previsão, troca") vale mais que dois servidores.

## Lado a lado

| | Backup & Restore | Pilot Light | Warm Standby | Multi-Site |
|---|---|---|---|---|
| Ligado do outro lado | nada | o banco | tudo, pequeno | tudo, cheio |
| No dia, você | constrói | liga | aumenta | desvia |
| Depende de criar máquinas na crise | muito | sim | um pouco | não |
| Protege de `DELETE` errado | **sim** | não | não | não |
| Dá para testar todo dia | não | em parte | sim | já está testado |
| Muda o programa | não | não | pouco | bastante |

A quarta linha é a que mais se esquece. As três da direita copiam o erro na hora. **Toda estratégia leva o primeiro degrau junto.**

## Misturar é o normal

```arvore
quitanda/
├── pedidos-e-pagamento # Warm Standby: 15 minutos
├── entregas # Pilot Light: uma hora
├── catalogo # os arquivos já estão na CDN; Backup & Restore
├── relatorios # Backup & Restore: amanhã está bom
└── ambiente-de-teste # só o código; se perder, recria
```

A escolha de cada um sai da [conversa com o negócio](/conceitos/definir-com-o-negocio-na-aws), e a etiqueta do recurso guarda a decisão.

## Antes de pagar pela segunda região

Três coisas dão mais resultado por dólar, e cabem em qualquer conta:

1. Três zonas, com folga para perder uma.
2. Backup em outra conta, [restaurado de verdade](/conceitos/testar-a-restauracao-na-aws) uma vez por mês.
3. Publicação que volta atrás sozinha quando os erros sobem.

> [!atencao] O degrau comprado e não usado
>
> A empresa paga *Warm Standby* há dois anos e nunca trocou de região. No dia da queda, o time tem medo de apertar o botão e fica olhando a página de avisos da AWS por três horas. Na prática, ela tinha *Backup & Restore* ao preço de *Warm Standby*. O que faz o degrau funcionar é o [ensaio](/conceitos/dia-de-simulacao-ensaiar-o-desastre-na-aws).
