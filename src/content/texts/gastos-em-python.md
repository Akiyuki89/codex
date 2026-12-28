> [!definicao]
>
> Um **caçador de gastos estranhos** lê as compras de muitos cartões, aprende o costume de cada um e separa as que não combinam: um valor absurdo, uma cobrança repetida, uma sequência rápida demais.

> [!analogia] O padeiro que conhece a freguesia
>
> Seu Raul leva quatro pães todo dia. Se ele pedir **quatrocentos**, o padeiro pergunta: “é isso mesmo?”. Para o dono da lanchonete, quatrocentos é o normal. O padeiro não tem um número mágico. Ele compara cada pedido com **o costume daquela pessoa**.

```animacao
pedido-do-seu-raul-python
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Volume | A lista com tudo não cabe na memória | Ler uma linha por vez e organizar no disco |
| Sujeira | `1.234,56`, `54.90`, linha cortada | Limpar com regra clara e recusar o que é duvidoso |
| Conexão que cai | O arquivo chega pela metade | Continuar de onde parou e conferir a impressão digital |
| Conta demorada | Um núcleo trabalha e os outros assistem | Vários processos ao mesmo tempo |
| Costume mal medido | Um valor absurdo muda a média e se esconde nela | Mediana, que não se assusta |

## O caminho de uma compra

**Do banco ao relatório**

```fluxo
Baixar os extratos, quatro por vez
Conferir se cada arquivo chegou inteiro
Limpar linha por linha e contar as recusadas
Guardar a compra na gaveta do seu cartão
Abrir uma gaveta por vez e investigar cada cartão
Juntar as cem piores suspeitas num relatório
```

O truque está nas **gavetas**. Uma compra de março pode estar no arquivo de um banco, e a cobrança repetida, no de outro. Em vez de juntar tudo na memória, espalhamos as compras em 64 gavetas no disco. Todas as compras de um cartão caem na mesma. Aí basta abrir uma por vez.

## As pastas

```arvore
cacador-de-gastos/
├── pyproject.toml
├── cacador/
│   ├── dominio/  # o que é uma compra e o que é estranho
│   │   ├── gasto.py
│   │   ├── limpeza.py
│   │   ├── categorias.py
│   │   └── regras.py
│   ├── aplicacao/
│   │   ├── portas.py  # o que a caçada precisa do mundo
│   │   └── cacar.py  # a ordem dos passos
│   ├── infra/  # arquivos, rede, processos, página
│   ├── principal.py  # encaixa as peças
│   └── __main__.py
├── testes/
└── carga/  # inventa extratos e mede
```

Crie também um `__init__.py` vazio em `cacador` e em cada pasta dentro dela. É ele que faz o Python tratar a pasta como um pacote.

Você precisa do **Python 3.14** ou mais novo. A única biblioteca de fora é a `httpx`, que faz pedidos pela internet de forma assíncrona.

```toml pyproject.toml
[project]
name = "cacador"
version = "1.0.0"
requires-python = ">=3.14"
dependencies = ["httpx>=0.28,<1"]

[project.scripts]
cacador = "cacador.principal:main"

[dependency-groups]
dev = ["pytest>=9", "ruff", "mypy"]

[build-system]
requires = ["setuptools>=80"]
build-backend = "setuptools.build_meta"

[tool.setuptools.packages.find]
include = ["cacador*"]

[tool.ruff]
line-length = 100
lint.select = ["E", "F", "I", "B", "UP", "SIM"]

[tool.pytest]
testpaths = ["testes"]
```

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install --group dev -e .
```

## Aonde queremos chegar

Medimos com 2 milhões de linhas, na mesma máquina e com as **mesmas regras**:

| | Ingênua | Deste projeto, 8 processos |
| --- | --- | --- |
| Tempo | de 15 a 18 s | menos de 1,5 s |
| Memória | 1.351 MB | cerca de 300 MB |
| Estranhezas achadas | 522 de 527 | 522 de 527 |

Com 10 milhões de linhas, a versão do projeto terminou em cerca de 7 segundos. A ingênua, pela conta, pediria mais de 6 GB. O [artigo de desempenho](/conceitos/gastos-em-python-desempenho) mostra como repetir a medição.

> [!nao] Usar extrato de verdade para treinar
>
> Extrato tem nome, hábito e endereço de gente. Todos os dados deste projeto são **inventados** por um programa que você vai rodar. O mesmo vale para o seu trabalho: teste com dado falso e deixe o real no lugar protegido dele.

> [!atencao] Suspeita não é acusação
>
> O programa aponta o que **foge do costume**. Uma geladeira nova também foge. Quem decide se é golpe é uma pessoa, olhando o motivo escrito ao lado. Nunca bloqueie o cartão de alguém só com isto.
