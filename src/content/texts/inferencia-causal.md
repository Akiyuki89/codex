> [!definicao]
>
> **Inferência causal** é o conjunto de ideias para responder “o que **acontece se eu fizer** isto?”. Um modelo comum responde outra pergunta: “o que costuma **aparecer junto** com isto?”. As duas respostas podem apontar para lados opostos.

> [!analogia] Os bombeiros e o estrago
>
> Olhe os registros da cidade: quanto **mais bombeiros** vão ao incêndio, **maior o prejuízo**. Devemos mandar menos bombeiros? Claro que não. O **tamanho do fogo** chama mais bombeiros e também queima mais coisas. Ele é a causa dos dois lados. Quem esquece o fogo acusa os bombeiros.

```animacao
bombeiros-e-o-estrago-ml
```

## Dois futuros para cada pessoa

Pense numa cliente, Bia. Ela pode receber uma ligação ou não. São dois **resultados potenciais**: o que ela faria **com** a ligação e o que faria **sem**. O efeito em Bia é a diferença entre os dois. O problema: só um acontece.

Numa simulação, podemos espiar os dois. O **efeito médio** (*ATE*) é a média das diferenças:

```py
import pandas as pd

t = pd.DataFrame({
    "pessoa": ["Ana", "Bia", "Caio", "Davi", "Eva", "Fábio"],
    "sem":    [9, 8, 8, 3, 2, 2],              # compras se NÃO recebesse a ligação
    "com":    [10, 9, 9, 4, 3, 3],             # compras se recebesse
    "ligou":  [1, 1, 1, 0, 0, 0]})             # ligaram para quem já comprava muito
t["visto"] = t["com"].where(t["ligou"] == 1, t["sem"])
print(t.to_string(index=False))

media = t.groupby("ligou")["visto"].mean()
print("\nefeito médio de verdade:", (t["com"] - t["sem"]).mean())
print("diferença que se observa:", round(media[1] - media[0], 2))
```

```text
pessoa  sem  com  ligou  visto
   Ana    9   10      1     10
   Bia    8    9      1      9
  Caio    8    9      1      9
  Davi    3    4      0      3
   Eva    2    3      0      2
 Fábio    2    3      0      2

efeito médio de verdade: 1.0
diferença que se observa: 7.0
```

A ligação rende **uma** compra. Os dados mostram **sete**, porque ligaram para quem já comprava. Na vida real, você só tem a coluna `visto`.

## Desenhar quem causa quem

Um **grafo causal** é um desenho com setas: cada seta quer dizer “causa”. Dois formatos merecem atenção.

```text
confundidor:   tamanho do fogo → bombeiros       colisor:   talento → contratado
               tamanho do fogo → prejuízo                   simpatia → contratado
```

- **Confundidor**: causa os dois lados. **Leve em conta** (compare incêndios do mesmo tamanho).
- **Colisor**: é **consequência** dos dois lados. **Deixe quieto**.

O colisor é o mais traiçoeiro. Aqui, talento e simpatia são sorteados separados, sem relação nenhuma:

```py
import numpy as np
rng = np.random.default_rng(732)
talento, simpatia = rng.normal(size=20_000), rng.normal(size=20_000)
contratado = talento + simpatia > 1.5           # a vaga exige a soma dos dois

corr = lambda x, y: np.corrcoef(x, y)[0, 1].round(2)
print("em todo mundo:", corr(talento, simpatia))
print("só entre os contratados:", corr(talento[contratado], simpatia[contratado]))
```

```text
em todo mundo: -0.01
só entre os contratados: -0.67
```

Olhando só os contratados, parece que gente talentosa é antipática. A **seleção** criou a relação: quem entrou com pouco talento precisou de muita simpatia. Filtrar a base (“só clientes ativos”, “só quem respondeu”) pode fazer o mesmo.

Então, “controlar por tudo” é má ideia. Leve em conta o que veio **antes** do tratamento e influencia os dois lados. Não mexa no que veio **depois**.

## Quando dá para calcular o efeito

**Identificar** um efeito é mostrar que ele pode ser calculado com os dados que você tem, dadas certas hipóteses. As principais:

| Hipótese | Em português claro | Dá para testar? |
| --- | --- | --- |
| **Sem confundidor escondido** | Tudo o que influenciou a escolha e o resultado está na tabela | **Não.** Depende de conhecer o assunto |
| **Sobreposição** | Em cada tipo de pessoa, há gente com e sem tratamento | Sim, olhando os dados |
| **Sem interferência** | O tratamento de um não muda o resultado do outro | Em parte |

Veja a falta de sobreposição:

```py
d = pd.DataFrame({"plano": ["grátis"]*4 + ["médio"]*4 + ["empresa"]*4,
                  "ligou": [0,0,0,0,  0,1,0,1,  1,1,1,1]})
print(pd.crosstab(d["plano"], d["ligou"]))
```

```text
ligou    0  1
plano        
empresa  0  4
grátis   4  0
médio    2  2
```

Todo cliente “empresa” recebeu a ligação. Não há com quem comparar, e nenhuma fórmula resolve. O honesto é dizer: “só sabemos do plano médio”.

O sorteio dos [experimentos A/B](/conceitos/experimentos-ab) garante as duas primeiras de uma vez. Sem ele, você depende delas.

> [!sim] Desenhe antes de calcular
>
> Cinco minutos com papel e setas, junto de quem conhece a operação, revelam mais que trocar de algoritmo.

> [!nao] Leia importância de atributo como causa
>
> O modelo pode dar peso alto a “abriu chamado”. Proibir chamados não segura cliente nenhum.

> [!atencao] O próprio modelo cria confundidores
>
> Depois que um modelo passa a escolher quem recebe a ligação, os dados novos saem com a preferência dele embutida. Guarde a nota que cada pessoa tinha na hora da escolha e reserve uma fatia sorteada. Sem isso, daqui a seis meses ninguém saberá se a ligação funciona.
