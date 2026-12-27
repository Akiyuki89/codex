> [!definicao]
>
> Nesta prática, você **simula** um classificador e mede a **precisão**: dos casos que ele avisou, quantos eram verdade. Depois, confere com o [teorema de Bayes](/conceitos/probabilidade-condicional-e-bayes).

> [!analogia] O exame de uma doença rara
>
> A cidade inteira faz o exame. Ele é bom: acha 9 em cada 10 doentes. Na saída, há uma fila enorme de gente com resultado positivo, e **quase todos estão saudáveis**. São os 5% de enganos sobre uma multidão sem a doença. Por isso existe o **segundo exame**.

```animacao
exame-de-doenca-rara-ml
```

## O desafio

Simule um classificador com 1% de positivos, sensibilidade de 90% e 5% de falsos positivos entre os negativos. Confira a precisão por Bayes.

Os termos:

- **Sensibilidade**, ou *recall*: dos casos **verdadeiros**, quantos o modelo achou.
- **Taxa de falsos positivos**: dos casos **negativos**, quantos ele acusou por engano.
- **Precisão**: dos **avisos**, quantos eram verdadeiros.

Antes de seguir, chute um valor para a precisão. Escreva num papel.

## 1. Simular

```py rara.py
import numpy as np

rng = np.random.default_rng(42)

def simular(n, base=0.01, sensibilidade=0.90, falso_alarme=0.05):
    verdade = rng.random(n) < base
    chance_de_avisar = np.where(verdade, sensibilidade, falso_alarme)
    aviso = rng.random(n) < chance_de_avisar
    return verdade, aviso

verdade, aviso = simular(1_000_000)
certos = (aviso & verdade).sum()
falsos = (aviso & ~verdade).sum()
perdidos = (~aviso & verdade).sum()
print("avisos certos:", certos, "| alarmes falsos:", falsos, "| perdidos:", perdidos)
print("sensibilidade:", round(certos / verdade.sum(), 3))
print("precisão:     ", round(certos / aviso.sum(), 3))
```

```text
avisos certos: 8995 | alarmes falsos: 49332 | perdidos: 1069
sensibilidade: 0.894
precisão:      0.154
```

## 2. Conferir por Bayes

```py rara.py
def precisao_bayes(base, sensibilidade, falso_alarme):
    certos = sensibilidade * base
    falsos = falso_alarme * (1 - base)
    return certos / (certos + falsos)

print("por Bayes:", round(precisao_bayes(0.01, 0.90, 0.05), 4))
```

```text
por Bayes: 0.1538
```

À mão: 0,009 ÷ (0,009 + 0,0495) = 0,1538. De cada **6 ou 7** avisos, um é verdadeiro.

## 3. A acurácia esconde tudo

```py rara.py
print("acurácia do classificador:", round((aviso == verdade).mean(), 3))
print("acurácia de dizer sempre não:", round((~verdade).mean(), 3))
```

```text
acurácia do classificador: 0.95
acurácia de dizer sempre não: 0.99
```

O programa inútil, que nunca avisa ninguém, tem a acurácia **maior**. Com classe rara, essa métrica premia a preguiça.

## 4. O que melhora a precisão?

```py rara.py
casos = {
    "como está":                 (0.01, 0.90, 0.05),
    "sensibilidade 99%":         (0.01, 0.99, 0.05),
    "falso alarme cai para 1%":  (0.01, 0.90, 0.01),
    "segundo exame nos avisos":  (precisao_bayes(0.01, 0.90, 0.05), 0.90, 0.05),
}
for nome, (b, s, f) in casos.items():
    print(f"{nome:<27}{precisao_bayes(b, s, f):.0%}")
```

```text
como está                  15%
sensibilidade 99%          17%
falso alarme cai para 1%   48%
segundo exame nos avisos   77%
```

O segundo exame usa como taxa-base a precisão do primeiro. A conta supõe que os erros dos dois são **independentes**: quem foi acusado por engano uma vez não tem mais chance de ser acusado de novo.

## 5. E com poucos dados?

```py rara.py
for n in (1_000, 10_000, 100_000):
    p = []
    for _ in range(300):
        v, a = simular(n)
        p.append((a & v).sum() / a.sum())
    print(
        f"n={n:>6}: precisão entre {np.quantile(p, 0.025):.2f} e {np.quantile(p, 0.975):.2f} em 95% das vezes"
    )
```

```text
n=  1000: precisão entre 0.07 e 0.26 em 95% das vezes
n= 10000: precisão entre 0.13 e 0.18 em 95% das vezes
n=100000: precisão entre 0.14 e 0.16 em 95% das vezes
```

## O que concluir

- Um classificador com números bonitos produz, neste cenário, **mais de cinco alarmes falsos para cada aviso certo**.
- Isso não o torna inútil. Sem ele, você olharia 100 casos para achar 1. Com ele, olha 6 ou 7.
- Reduzir o falso alarme de 5% para 1% triplicou a precisão. Subir a sensibilidade quase não mudou nada.
- Com mil casos, há só uns 10 positivos, e a precisão medida pode sair de 7% ou de 26% com o mesmo classificador. Um teste pequeno não decide.

## Limitação

O classificador simulado erra **ao acaso**, com a mesma chance para todos. Um modelo real erra mais em certos grupos e em casos parecidos entre si. O segundo exame, na vida real, também tende a repetir os enganos do primeiro. O ganho do passo 4 é, portanto, um teto otimista.

## Vá além

1. Que taxa de falso alarme é necessária para uma precisão de 50%?
2. Dê um custo a cada tipo de erro e ache quando vale a pena usar o classificador.
3. Mude a base para 10% só na simulação, sem avisar ninguém. O que o painel mostraria?

> [!atencao] Diga a frase inteira
>
> Troque “o modelo acerta 90%” por “de cada 100 casos verdadeiros, ele acha 90; e, de cada 100 avisos, uns 15 são verdadeiros”. São duas frases, e nenhuma substitui a outra.
