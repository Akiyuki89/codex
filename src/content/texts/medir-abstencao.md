> [!definicao]
>
> **Medir a abstenção** é verificar se o sistema recusa **as perguntas certas**. Recusar tudo e responder tudo são os dois extremos inúteis.

> [!analogia] Passar a vez no programa de perguntas
>
> O participante pode **passar**. Quem nunca passa erra muito e perde pontos. Quem passa sempre termina com zero erro e **zero ponto**. O bom jogador passa quando não sabe, e o segredo está em **perceber** que não sabe. Para avaliá-lo, conte as duas coisas: as que errou por teimosia e as que passou sabendo.

```animacao
passar-a-vez-ml
```

## Os dois erros

| | O acervo tem a resposta | O acervo não tem |
| --- | --- | --- |
| **Respondeu** | Agora sim, avalie a resposta | **Respondeu sem evidência** |
| **Recusou** | **Recusa indevida** | Acertou em recusar |

São erros de donos diferentes. Quem recebe a recusa indevida abre um chamado e reclama. Quem recebe a resposta sem evidência **acredita**, e você só descobre depois.

Para medir, o [conjunto de avaliação](/conceitos/conjunto-de-avaliacao-para-rag) precisa ter perguntas sem resposta. O nosso tem 6 em 40.

## Uma decisão com um limiar

O nosso “sistema” responde com o trecho em 1º lugar. A confiança é a nota do [reranker](/conceitos/reranking) para o melhor dos 5 primeiros. Abaixo do limiar, ele recusa:

```py abster.py
import numpy as np
from acervo import IDS, TEXTOS, PERGUNTAS
from reordenar import Reordenador
from vetores import Codificador

consultas = [p["pergunta"] for p in PERGUNTAS]
codificar, reordenar = Codificador("e5"), Reordenador()
S = codificar(consultas, pergunta=True) @ codificar(TEXTOS).T
ordem = np.argsort(-S, axis=1)
confianca = np.array(
    [reordenar(q, [TEXTOS[j] for j in ordem[i, :5]]).max() for i, q in enumerate(consultas)]
)
tem = np.array([bool(p["evidencias"]) for p in PERGUNTAS])
certo = np.array([IDS[ordem[i, 0]] in p["evidencias"] for i, p in enumerate(PERGUNTAS)])

def medir(limiar):
    responde = confianca >= limiar
    return {
        "recusa_indevida": int((tem & ~responde).sum()),
        "sem_evidencia": int((~tem & responde).sum()),
        "cobertura": responde.mean(),
        "acerto": certo[responde].mean(),
    }

m = medir(-3.0)
print(f"recusas indevidas: {m['recusa_indevida']} de {tem.sum()}")
print(f"respondidas sem evidência: {m['sem_evidencia']} de {(~tem).sum()}")
```

```text
recusas indevidas: 7 de 34
respondidas sem evidência: 3 de 6
```

## Qualidade em função da cobertura

**Cobertura** é a parte das perguntas que o sistema aceita. Suba o limiar aos poucos e anote o acerto **entre as respondidas**:

```py abster.py
print("cobertura  acerto  recusas indevidas  sem evidência")
for alvo in (1.0, 0.9, 0.8, 0.7, 0.6, 0.5):
    limiar = np.sort(confianca)[::-1][round(alvo * len(confianca)) - 1]
    m = medir(limiar)
    print(
        f"{m['cobertura']:>8.0%} {m['acerto']:>7.0%} {m['recusa_indevida']:>12} {m['sem_evidencia']:>15}"
    )
```

```text
cobertura  acerto  recusas indevidas  sem evidência
    100%     75%            0               6
     90%     75%            3               5
     80%     81%            5               3
     70%     89%            7               1
     60%     96%           11               1
     50%    100%           14               0
```

Leia de cima para baixo. Respondendo tudo, um quarto sai errado. Respondendo metade, tudo sai certo, e **catorze** pessoas com pergunta boa ficam sem resposta. Não existe linha “correta” nessa tabela. Existe a que combina com o seu caso.

## Escolher pelo custo

Dê um preço a cada erro, como em [limiar e custo](/conceitos/limiar-e-custo-do-erro). Os valores abaixo são inventados:

```py abster.py
def melhor_limiar(custo_recusa, custo_erro):
    def custo(l):
        r = confianca >= l
        return custo_recusa * (tem & ~r).sum() + custo_erro * (r & ~certo).sum()
    opcoes = np.append(np.sort(confianca), np.inf)          # inf: recusar tudo
    l = min(opcoes, key=custo)
    return f"cobertura {np.mean(confianca >= l):.0%}"

print("dica de uso do sistema (recusa 1, erro 2): ", melhor_limiar(1, 2))
print("regra que mexe com dinheiro (recusa 1, erro 20):", melhor_limiar(1, 20))
```

```text
dica de uso do sistema (recusa 1, erro 2):  cobertura 68%
regra que mexe com dinheiro (recusa 1, erro 20): cobertura 52%
```

O mesmo sistema, com os mesmos números, deve ser mais calado num assunto que no outro. Um limiar **por tipo de pergunta** costuma valer mais que um limiar geral.

O limiar foi escolhido e medido nas mesmas 40 perguntas, só para mostrar a conta. Num projeto, escolha na parte `dev` e confira na `teste`.

> [!sim] Acompanhe a taxa de recusa em produção
>
> Um salto de 10% para 30% em um dia costuma ser um conector quebrado, e não uma mudança nos usuários.

> [!nao] Comemorar 100% de acerto
>
> Pergunte logo: com que cobertura?

> [!atencao] Seis perguntas sem resposta são poucas
>
> Aqui, cada uma vale 17 pontos percentuais. “Respondeu 2 de 6” não distingue um sistema bom de um ruim. Se a abstenção importa no seu caso, escreva pelo menos trinta dessas, no assunto do acervo.
