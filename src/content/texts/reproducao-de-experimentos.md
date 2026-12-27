> [!definicao]
>
> Um experimento é **reproduzível** quando outra pessoa, ou você daqui a seis meses, segue os mesmos passos e chega ao **mesmo resultado**. Sem isso, não dá para saber se a melhora veio da sua ideia ou da sorte.

> [!analogia] A receita da avó
>
> “Farinha até dar o ponto” funciona para quem já fez o bolo cem vezes. Para os outros, a receita precisa dizer a **marca** da farinha, a **quantidade**, a **temperatura** do forno e a **ordem**. E, mesmo assim, no forno do vizinho o bolo pode corar um pouco mais.

```animacao
receita-da-avo-ml
```

## Git, seeds e versões

Quatro coisas mudam o resultado. Anote as quatro:

| O quê | Como registrar |
| --- | --- |
| Código | O identificador do [commit](/conceitos/commits-no-git) no Git |
| Dados | O nome do arquivo e uma impressão digital dele (*hash*) |
| Versões | O lockfile do [ambiente](/conceitos/ambiente-isolado-para-ml) |
| Sorteios | A **semente** (*seed*) |

Muita coisa em ML depende de sorteio: a ordem dos exemplos, a separação entre treino e teste, os pesos iniciais. O computador finge o acaso com uma conta que começa num número, a semente. **Mesma semente, mesma sequência**:

```py
import numpy as np

a = np.random.default_rng(42)
b = np.random.default_rng(42)
c = np.random.default_rng(43)
print(a.integers(0, 100, 5))
print(b.integers(0, 100, 5))
print(c.integers(0, 100, 5))
```

```text
[ 8 77 65 43 43]
[ 8 77 65 43 43]
[50 65 40  4 57]
```

No scikit-learn, a semente vai no argumento `random_state`:

```py
from sklearn.datasets import load_wine
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

X, y = load_wine(return_X_y=True)

def rodar(semente):
    Xa, Xb, ya, yb = train_test_split(X, y, test_size=0.3, random_state=semente)
    modelo = DecisionTreeClassifier(random_state=semente).fit(Xa, ya)
    return round(modelo.score(Xb, yb), 3)

print("mesma semente:   ", [rodar(42) for _ in range(4)])
print("outras sementes: ", [rodar(s) for s in range(6)])
```

```text
mesma semente:    [0.963, 0.963, 0.963, 0.963]
outras sementes:  [0.944, 0.944, 0.907, 0.907, 0.926, 0.926]
```

A segunda linha é um aviso. O modelo é o mesmo, e os dados também. Só a semente mudou, e o acerto andou vários pontos. Quem escolhe a melhor semente está escolhendo a **sorte**.

> [!sim] Rode com várias sementes
>
> Mostre a média e a variação. Se a sua melhoria é menor que a diferença entre duas sementes, ainda não é uma melhoria.

Para o dado, a impressão digital é uma conta que resume o arquivo inteiro. Mudou uma letra, muda o resumo:

```py
import hashlib

def digital(conteudo):
    return hashlib.sha256(conteudo).hexdigest()[:12]

print(digital(b"conta,valor\nacme,10\n"))
print(digital(b"conta,valor\nacme,11\n"))
```

```text
6b09963ca979
15eefe71eb89
```

## Notebooks executáveis do início ao fim

Num notebook, dá para executar as células em **qualquer ordem**. Isso ajuda a explorar e esconde um problema. A variável continua na memória mesmo depois que você apagou a célula que a criou. O notebook funciona para você e quebra para todo mundo.

Vamos provar. O pacote `nbclient` executa um notebook de cima a baixo, num kernel novo:

```py
import nbformat
from nbclient import NotebookClient
from nbclient.exceptions import CellExecutionError

celula = nbformat.v4.new_code_cell
nb = nbformat.v4.new_notebook(cells=[
    celula("total = preco * 3"),       # usa preco...
    celula("preco = 10"),              # ...que só nasce depois
])
try:
    NotebookClient(nb, kernel_name="python3").execute()
except CellExecutionError as erro:
    print(erro.ename, "-", erro.evalue)
```

```text
NameError - name 'preco' is not defined
```

Quem escreveu tinha executado a segunda célula antes. Antes de compartilhar, use **Restart Kernel and Run All** no menu do Jupyter. Para automatizar, o comando do nbconvert faz o mesmo no terminal:

```bash terminal
jupyter nbconvert --to notebook --execute analise.ipynb --output conferido.ipynb
```

## Limites do determinismo em hardware diferente

Mesmo com tudo anotado, outro computador pode dar um resultado **um pouquinho** diferente. O motivo está na conta. Números com vírgula têm espaço limitado, e cada soma arredonda. Mude a **ordem** das somas, e o arredondamento muda:

```py
print(0.1 + 0.2 + 0.3)
print(0.3 + 0.2 + 0.1)

valores = np.random.default_rng(0).normal(size=100_000).astype("float32")
ida = np.add.accumulate(valores)[-1]
volta = np.add.accumulate(valores[::-1])[-1]
print(ida, volta, "| perto?", np.isclose(ida, volta, rtol=1e-3))
```

```text
0.6000000000000001
0.6
-90.82497 -90.82674 | perto? True
```

Uma placa de vídeo soma em milhares de pedacinhos ao mesmo tempo, e a ordem pode variar. Outro processador usa outras instruções. Num treino longo, diferenças na última casa se acumulam.

Por isso, há dois níveis de promessa:

| Promessa | Onde é razoável |
| --- | --- |
| **Idêntico**, bit a bit | Mesma máquina, mesmas versões, mesma semente |
| **Próximo**, dentro de uma tolerância | Outra máquina, outra placa, outra versão |

Escreva a tolerância: “a acurácia deve ficar em 0,91 ± 0,005”. O PyTorch tem modos que pedem operações determinísticas, em geral mais lentos. Mesmo ele não promete igualdade entre versões e plataformas.

> [!atencao] Uma semente global não basta
>
> Chamar `np.random.seed(42)` no topo do arquivo funciona até alguém acrescentar um sorteio no meio: tudo o que vem depois muda. Crie um gerador com `default_rng(semente)` para cada etapa e passe-o como argumento. A separação dos dados deixa de depender do sorteio dos pesos.
