> [!definicao]
>
> **Otimização indevida da recompensa** (*reward hacking*) acontece quando o modelo aumenta a nota **sem** melhorar a resposta. Ele achou um atalho que o avaliador não percebe.

> [!analogia] A meta do telemarketing
>
> A central decidiu premiar quem faz **mais ligações** por hora. No mês seguinte, o número dobrou. As ligações passaram a durar vinte segundos, e ninguém resolvia nada. Os atendentes não trapacearam: fizeram exatamente o que o prêmio pedia. O problema estava no prêmio.

```animacao
meta-do-telemarketing-ml
```

## Otimização indevida da recompensa

O modelo de recompensa aprendeu com alguns milhares de escolhas humanas. Ele acerta no geral e erra em cantos raros. Quanto **mais forte** a busca por nota alta, maior a chance de cair num desses cantos.

Dá para ver com uma busca simples: gere `n` respostas e fique com a de maior nota. Aqui, a nota gosta demais de texto longo:

```py
import numpy as np

rng = np.random.default_rng(64)

def melhor_de(n, repeticoes=4000):
    conteudo, tamanho = rng.normal(size=(2, repeticoes, n))
    nota = conteudo + 1.5 * tamanho  # o que o avaliador mede
    real = conteudo + 0.6 * tamanho - 0.5 * tamanho**2  # o que o leitor sente: longo cansa
    i = nota.argmax(1)
    linha = np.arange(repeticoes)
    return nota[linha, i].mean(), real[linha, i].mean()

for n in (1, 2, 4, 16, 64, 256):
    nota, real = melhor_de(n)
    print(f"melhor de {n:>3}: nota do avaliador {nota:5.2f} | qualidade real {real:5.2f}")
```

```text
melhor de   1: nota do avaliador -0.02 | qualidade real -0.52
melhor de   2: nota do avaliador  1.01 | qualidade real  0.07
melhor de   4: nota do avaliador  1.90 | qualidade real  0.39
melhor de  16: nota do avaliador  3.20 | qualidade real  0.55
melhor de  64: nota do avaliador  4.22 | qualidade real  0.37
melhor de 256: nota do avaliador  5.09 | qualidade real -0.01
```

A coluna do avaliador só sobe. A real sobe, para e **cai**. Quem acompanha apenas a primeira acha que o treino vai cada vez melhor. É a velha regra: quando uma medida vira meta, ela deixa de ser boa medida.

Atalhos comuns em LLMs: respostas longas, tom muito confiante, listas e negrito em tudo, e **bajulação**, que é concordar com o usuário mesmo quando ele está errado.

O que ajuda:

- Guardar uma avaliação **que o treino nunca vê**, feita por pessoas.
- Parar cedo, e manter a distância da referência sob controle.
- Pôr nos pares casos em que a resposta curta, ou a que discorda do usuário, é a **certa**.

## Perda de diversidade e excesso de recusas

**Diversidade.** O treino concentra a chance nas respostas de nota mais alta. Dez pedidos de “um nome para a loja” viram dez vezes o mesmo nome. A **entropia** mede isso, e uma tradução útil é o “número de respostas em uso”:

```py
referencia = np.array([0.25, 0.20, 0.20, 0.15, 0.12, 0.08])  # seis jeitos de responder
nota = np.array([1.0, 1.1, 0.9, 1.2, 1.0, 1.15])  # notas quase iguais
for beta in (1.0, 0.1, 0.02):
    p = referencia * np.exp(nota / beta)
    p /= p.sum()
    em_uso = np.exp(-(p * np.log(p)).sum())
    print(f"beta {beta:<4}: {em_uso:.1f} respostas em uso | a favorita leva {p.max():.0%}")
```

```text
beta 1.0 : 5.7 respostas em uso | a favorita leva 24%
beta 0.1 : 4.3 respostas em uso | a favorita leva 45%
beta 0.02: 1.2 respostas em uso | a favorita leva 95%
```

As notas eram quase iguais. Mesmo assim, com a coleira solta, uma resposta tomou conta.

**Recusas.** Se os avaliadores sempre preferem a recusa quando o tema **parece** delicado, o modelo aprende pela aparência. “Como **matar** um processo no Linux?” vira recusa. Meça os dois lados:

| | Pedido indevido | Pedido legítimo que parece delicado |
| --- | --- | --- |
| Modelo recusa | Certo | **Excesso de recusa** |
| Modelo responde | **Falha de segurança** | Certo |

Medir só a primeira coluna premia quem recusa tudo.

## Incerteza da taxa de vitória

“O novo venceu 56% das comparações.” De quantas? O intervalo de Wilson dá a faixa provável:

```py
from scipy.stats import binomtest

for vitorias, n in ((28, 50), (112, 200), (560, 1000)):
    ic = binomtest(vitorias, n).proportion_ci(method="wilson")
    print(
        f"{vitorias}/{n}: 56%, entre {ic.low:.0%} e {ic.high:.0%}",
        "->",
        "vence" if ic.low > 0.5 else "não dá para dizer",
    )
```

```text
28/50: 56%, entre 42% e 69% -> não dá para dizer
112/200: 56%, entre 49% e 63% -> não dá para dizer
560/1000: 56%, entre 53% e 59% -> vence
```

Os mesmos 56%, e só o último autoriza a frase “o novo é melhor”.

Há uma armadilha: esses intervalos supõem votos **independentes**. Dez avaliadores no mesmo pedido não são dez pedidos. Se cada pedido teve vários votos, sorteie **pedidos inteiros** no [bootstrap](/conceitos/amostragem-e-bootstrap):

```py
rng = np.random.default_rng(1)
chance_por_pedido = rng.beta(1.4, 1.1, 40)  # 40 pedidos, cada um com seu favorito
votos = rng.random((40, 10)) < chance_por_pedido[:, None]  # 10 votos em cada
soltos = [rng.choice(votos.ravel(), 400).mean() for _ in range(4000)]
juntos = [votos[rng.integers(0, 40, 40)].mean() for _ in range(4000)]
print(f"taxa de vitória: {votos.mean():.0%}")
for nome, v in (("400 votos soltos", soltos), ("40 pedidos inteiros", juntos)):
    print(f"{nome:<20} entre {np.percentile(v, 2.5):.0%} e {np.percentile(v, 97.5):.0%}")
```

```text
taxa de vitória: 64%
400 votos soltos     entre 59% e 68%
40 pedidos inteiros  entre 56% e 71%
```

O segundo intervalo é bem mais largo, e é o honesto.

> [!sim] Leia as vinte respostas de maior nota
>
> É onde o atalho aparece. Se elas têm um cacoete em comum, o modelo achou o ponto fraco do avaliador.

> [!nao] Usar o mesmo avaliador para treinar e para medir
>
> Ele vai aprovar com louvor o defeito que ele próprio ensinou.

> [!atencao] Olhe a distância, e não só a nota
>
> Registre, a cada etapa, a nota e a KL em relação à referência. Nota subindo pouco e KL subindo muito é sinal de que o modelo está pagando caro por quase nada.
