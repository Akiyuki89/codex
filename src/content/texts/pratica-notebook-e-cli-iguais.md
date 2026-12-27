> [!definicao]
>
> Nesta prática, um **notebook** e um **comando de terminal** calculam a mesma métrica num **ambiente limpo**. Um terceiro programa compara os dois e falha se a diferença passar de uma **tolerância registrada**.

> [!analogia] As duas balanças
>
> Você pesa a mesma maçã na balança da cozinha e na do mercado. Uma diz 150 gramas, e a outra, 151. Tudo bem: você combinou antes que **até 2 gramas** é aceitável. Se uma disser 180, alguém está medindo outra coisa.

```animacao
duas-balancas-ml
```

## O desafio

Faça o notebook e a CLI reproduzirem a mesma métrica em ambiente limpo, dentro de uma tolerância registrada.

## O que preparar

| Arquivo | Papel |
| --- | --- |
| `experimento.py` | A função que treina e mede, usada pelos dois. Também é a CLI |
| `analise.ipynb` | O notebook, que só importa e mostra |
| `requirements.txt` | As dependências, com versão exata |
| `comparar.py` | Lê os dois resultados e decide |

## 1. A conta num lugar só

O modelo é uma reta ajustada com NumPy. A métrica é o erro médio, em horas, para prever o tempo de atendimento.

```py experimento.py
"""Treina uma reta e mede o erro médio em dados que ela não viu."""
import argparse, json
import numpy as np

def rodar(semente=42, n=400):
    rng = np.random.default_rng(semente)
    tamanho = rng.uniform(1, 10, n)                     # páginas do chamado
    horas = 2 + 0.7 * tamanho + rng.normal(0, 1, n)     # tempo de atendimento
    ordem = rng.permutation(n)
    treino, teste = ordem[:300], ordem[300:]
    b, a = np.polyfit(tamanho[treino], horas[treino], deg=1)
    erro = np.abs(horas[teste] - (a + b * tamanho[teste])).mean()
    return {"semente": semente, "erro_medio": float(erro)}

if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--semente", type=int, default=42)
    p.add_argument("--saida", required=True)
    args = p.parse_args()
    resultado = rodar(args.semente)
    with open(args.saida, "w") as f:
        json.dump(resultado, f)
    print(resultado)
```

## 2. O notebook, sem conta nenhuma

Um arquivo `.ipynb` é um JSON. Você pode criá-lo pelo Jupyter. Aqui, ele é escrito por código, para a prática caber na página:

```py criar_notebook.py
import nbformat
from nbformat.v4 import new_code_cell, new_markdown_cell, new_notebook

nb = new_notebook(cells=[
    new_markdown_cell("# Tempo de atendimento"),
    new_code_cell("import json\nfrom experimento import rodar\nr = rodar()\nr"),
    new_code_cell("json.dump(r, open('do_notebook.json', 'w'))"),
])
nbformat.write(nb, "analise.ipynb")
```

```py executar_notebook.py
import nbformat
from nbclient import NotebookClient

nb = nbformat.read("analise.ipynb", as_version=4)
NotebookClient(nb, kernel_name="python3").execute()
print("notebook executado,", len(nb.cells), "células")
```

## 3. A comparação

```py comparar.py
import json, sys

TOLERANCIA = 1e-6      # em horas; combinada antes de ver o resultado

a = json.load(open("do_notebook.json"))["erro_medio"]
b = json.load(open("da_cli.json"))["erro_medio"]
diferenca = abs(a - b)
print(f"notebook {a:.6f} | cli {b:.6f} | diferença {diferenca:.1e}")
if diferenca > TOLERANCIA:
    sys.exit("FALHOU: diferença acima da tolerância")
print("OK: dentro da tolerância")
```

## 4. Rodar num ambiente recém-criado

```text requirements.txt
numpy==2.5.5
nbclient==0.11.0
nbformat==5.11.1
ipykernel==7.4.0
```

```bash terminal
printf 'numpy==2.5.5\nnbclient==0.11.0\nnbformat==5.11.1\nipykernel==7.4.0\n' > requirements.txt
python3 -m venv limpo
limpo/bin/python -m pip install --quiet --disable-pip-version-check -r requirements.txt
limpo/bin/python criar_notebook.py
limpo/bin/python executar_notebook.py
limpo/bin/python experimento.py --saida da_cli.json
limpo/bin/python comparar.py
```

```text
notebook executado, 3 células
{'semente': 42, 'erro_medio': 0.8836357788749308}
notebook 0.883636 | cli 0.883636 | diferença 0.0e+00
OK: dentro da tolerância
[IPKernelApp] WARNING | Kernel is running over TCP without encryption. All communication (including code and outputs) is sent in plain text and is susceptible to eavesdropping. Use IPC transport or launch with kernel manager-provisioned CurveZMQ keys to enable transport encryption.
```

O kernel pode escrever um aviso sobre a conexão local não ser criptografada. Ele não atrapalha a conta.

A diferença foi zero: mesma máquina, mesma função, mesma semente, mesmas versões.

## 5. Ver falhar

Um teste que nunca falhou não provou nada. Troque a semente só na CLI:

```bash terminal
python experimento.py --saida da_cli.json --semente 7
python comparar.py
```

```text
{'semente': 7, 'erro_medio': 0.8247596930735884}
notebook 0.883636 | cli 0.824760 | diferença 5.9e-02
FALHOU: diferença acima da tolerância
```

## O que concluir

- A igualdade veio do **desenho**: há uma conta só, e os dois a importam. Com o código copiado nos dois lugares, eles se afastariam na primeira correção.
- O ambiente novo provou que a lista de dependências está completa. Se faltasse uma, o erro apareceria aqui, e não na máquina de um colega.
- A tolerância virou código. Ninguém precisa discutir se “deu quase igual”.

## Limitação

Tudo rodou no **mesmo computador**. Em outro processador, a diferença pode deixar de ser zero, e a tolerância de 1e-6 talvez precise mudar. Além disso, bater o número só prova que os dois caminhos fazem a **mesma** conta. Se a conta estiver errada, os dois estarão errados juntos.

## Vá além

1. Peça a alguém com outro sistema operacional que rode o passo 4 e mande o `da_cli.json`.
2. Grave no resultado as versões de Python e do NumPy.
3. Coloque os quatro comandos num [workflow do GitHub](/conceitos/primeiro-workflow-do-github-actions), para conferir a cada mudança.

> [!atencao] Escolha a tolerância pela decisão
>
> Pergunte qual diferença mudaria a sua escolha. Se o erro médio é de 0,8 hora, um desvio de 0,000001 não muda nada, e um de 0,1 pode mudar. Uma tolerância apertada demais falha à toa, e as pessoas passam a ignorá-la.
