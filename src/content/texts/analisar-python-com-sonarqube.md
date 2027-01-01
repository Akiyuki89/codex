> [!definicao]
>
> **Python** não precisa de compilação: o scanner lê os `.py` direto. Duas informações fazem diferença: **qual versão** do Python o projeto usa, e **quais pastas** não são suas.

> [!analogia] A receita e o ano do livro
>
> "Uma xícara" num livro de 1950 não é a xícara de hoje. Quem corrige a receita precisa saber **de quando é o livro**. E não adianta corrigir os livros do **vizinho** que ficaram na sua estante: esses são as bibliotecas da pasta `.venv`.

```animacao
receita-e-ano-do-livro-sonar
```

## O arquivo

```properties sonar-project.properties
sonar.projectKey=oficina-rotina
sonar.sources=app
sonar.tests=testes
sonar.python.version=3.13
```

## Três defeitos que o Python não conta

```py app/pedidos.py
def juntar(peca, lista=[]):
    lista.append(peca)
    return lista

def total(precos):
    try:
        return sum(precos)
    except:
        return 0

def frete(cidade):
    if cidade == "Santos":
        return 10
    elif cidade == "Santos":
        return 15
    return 20
```

```bash
pip install pysonar
pysonar
```

```text o que ele achou
app/pedidos.py:1  python:S5717  MAINTAINABILITY HIGH
    Change this default value to "None" and initialize this parameter inside the function/method.
app/pedidos.py:9  python:S5754  MAINTAINABILITY HIGH
    Specify an exception class to catch or reraise the exception
app/pedidos.py:16  python:S1862  RELIABILITY MEDIUM
    This branch duplicates the one on line 14.
```

O da lista engana até quem programa há anos. O valor padrão é criado **uma vez só**, e fica guardado entre as chamadas:

```py ver.py
from app.pedidos import juntar
print(juntar("vela"))
print(juntar("filtro"))
```

O resultado:

```text saída
['vela']
['vela', 'filtro']
```

O segundo cliente levou a vela do primeiro. O conserto é usar `lista=None` e criar a lista dentro da função.

## As pastas que não são suas

```properties sonar-project.properties (acrescente, se analisar a raiz)
sonar.exclusions=**/.venv/**,**/migrations/**
```

Apontar `sonar.sources` para a pasta do seu código é melhor do que analisar tudo e sair excluindo.

| Situação | O que fazer |
| --- | --- |
| Projeto em duas versões | `sonar.python.version=3.12, 3.13` |
| Cadernos `.ipynb` | Também são lidos, célula por célula |
| Já uso Ruff ou Bandit | Continue: [importe o relatório](/conceitos/importar-relatorios-de-outras-ferramentas) |
| Django e Flask | Há regras próprias, já no perfil padrão |

```ramos
pysonar ou o scanner comum?
O projeto é só Python -> pysonar: instala com pip
Há Python e JavaScript juntos -> O comum, ou a imagem do Docker
O CI já usa a ação do GitHub -> Ela basta, sem instalar nada
```

Aqui rodou o scanner comum, pela imagem do Docker. O `pysonar` está descrito conforme a documentação.

> [!atencao] O ano do livro
>
> Diga a versão, aponte para o que é seu, e deixe os livros do vizinho em paz.
