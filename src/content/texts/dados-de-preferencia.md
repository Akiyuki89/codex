> [!definicao]
>
> Um **dado de preferência** é um registro com um pedido, duas respostas e a escolha de alguém: “prefiro a A”, “prefiro a B” ou “tanto faz”.

> [!analogia] O exame de óculos
>
> O oftalmologista não pede uma nota de 1 a 10 para a lente. Ele troca e pergunta: “Melhor a **um** ou a **dois**?”. Comparar é natural. Às vezes, você responde “iguais”, e isso também informa. E, se ele desconfia, repete a pergunta com as lentes **trocadas de ordem**, para ver se você está mesmo enxergando.

```animacao
exame-de-oculos-ml
```

## Pares de respostas e empates

Cada registro guarda o suficiente para reconstruir a cena:

```json par.json
{
  "pedido": "Como cancelo a assinatura?",
  "resposta_1": "Em Conta > Plano > Cancelar.",
  "resposta_2": "Você pode cancelar a assinatura acessando o menu Conta...",
  "escolha": "1",
  "motivo": "direta e completa",
  "avaliador": "av-07",
  "origem": {"1": "modelo-novo", "2": "modelo-atual"}
}
```

O avaliador **não vê** o campo `origem`. O resumo mais comum é a **taxa de vitória**, em que o empate vale meio ponto para cada lado:

```py
votos = ["novo"] * 46 + ["atual"] * 34 + ["empate"] * 40
taxa = (votos.count("novo") + 0.5 * votos.count("empate")) / len(votos)
print(f"taxa de vitória do novo: {taxa:.0%} | empates: {votos.count('empate') / len(votos):.0%}")
print(f"ignorando os empates, pareceria: {46 / (46 + 34):.0%}")
```

```text
taxa de vitória do novo: 55% | empates: 33%
ignorando os empates, pareceria: 57%
```

Um terço de empates é um resultado: em boa parte dos casos, tanto faz. Sumir com eles exagera a diferença.

## Rubricas, ordem aleatória e revisão dupla

“Qual é melhor?” cada um entende de um jeito. Uma **rubrica** diz o que olhar e em que ordem:

**Rubrica curta, em ordem de peso**

```fluxo
Está correta? Um erro de fato perde de qualquer resposta correta
Responde ao que foi pedido?
Dá para agir com ela, sem outra pergunta?
Só então: clareza e tamanho
```

Dois cuidados completam o desenho:

- **Ordem aleatória**: sorteie, caso a caso, qual modelo aparece primeiro.
- **Revisão dupla**: duas pessoas julgam os mesmos casos, sem conversar. A concordância mostra se a rubrica funciona. Como parte dela sai por sorte, use o [kappa](/conceitos/rotulagem-de-dados):

```py
from sklearn.metrics import cohen_kappa_score

ana  = ["1", "1", "2", "=", "1", "2", "2", "1", "=", "1", "2", "1"]
beto = ["1", "1", "2", "1", "1", "2", "=", "1", "=", "2", "2", "1"]
iguais = sum(a == b for a, b in zip(ana, beto)) / len(ana)
print(f"concordam em {iguais:.0%} | descontada a sorte (kappa): {cohen_kappa_score(ana, beto):.2f}")
print("casos para conversar:", [i for i, (a, b) in enumerate(zip(ana, beto)) if a != b])
```

```text
concordam em 75% | descontada a sorte (kappa): 0.59
casos para conversar: [3, 6, 9]
```

Kappa baixo pede conserto na **rubrica**, e não troca de avaliador. Leve os casos de discordância para uma conversa e escreva a regra que faltava.

## Viés de extensão e de posição

**Viés de posição**: escolher a primeira só porque veio primeiro. **Viés de extensão**: escolher a mais longa porque parece mais completa. Pessoas têm os dois, e modelos usados como [juízes](/conceitos/juiz-llm-e-ragas) também.

Vamos simular um avaliador com os dois defeitos, comparando modelos de **qualidade igual**, em que B escreve mais:

```py
import numpy as np

rng = np.random.default_rng(64)
n = 2000
tam_a, tam_b = rng.normal(80, 20, n), rng.normal(120, 20, n)  # B é mais prolixo

def prefere_a(a_primeiro):  # qualidade igual: só os vieses decidem
    empurrao = 0.6 * np.where(a_primeiro, 1, -1) + 0.02 * (tam_a - tam_b)
    return rng.random(n) < 1 / (1 + np.exp(-empurrao))

sempre = prefere_a(np.ones(n, bool))
ida, volta = prefere_a(np.ones(n, bool)), prefere_a(np.zeros(n, bool))
print(f"A sempre primeiro:       A vence {sempre.mean():.0%}")
print(
    f"A primeiro {ida.mean():.0%}, A depois {volta.mean():.0%}: diferença por posição de {ida.mean() - volta.mean():.0%}"
)
print(f"média das duas ordens:   A vence {(ida.mean() + volta.mean()) / 2:.0%}")
parecidos = abs(tam_a - tam_b) < 10
print(
    f"só pares de tamanho parecido ({parecidos.sum()}): A vence {(ida[parecidos].mean() + volta[parecidos].mean()) / 2:.0%}"
)
```

```text
A sempre primeiro:       A vence 47%
A primeiro 45%, A depois 21%: diferença por posição de 24%
média das duas ordens:   A vence 33%
só pares de tamanho parecido (202): A vence 50%
```

A verdade é 50%. A primeira linha chega perto **por acidente**: a posição ajudava o A, e o tamanho ajudava o B. A média das duas ordens **cancela a posição**, e o tamanho continua empurrando. Olhar só os pares de tamanho parecido tira quase todo o resto. Com isso, a “derrota” do A virou empate.

> [!sim] Peça o motivo em uma linha
>
> “Mais completa”, “a outra errou o prazo”. Os motivos mostram o viés, e viram a próxima versão da rubrica.

> [!nao] Mostrar o nome do modelo
>
> Quem lê “versão nova” já está torcendo. Esconda a origem até o fim da contagem.

> [!atencao] Preferência não é verdade
>
> Gente prefere a resposta confiante, mesmo errada, quando não tem como conferir. Em perguntas com resposta certa, corrija os fatos primeiro, e só depois pergunte a preferência.
