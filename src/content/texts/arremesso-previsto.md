> [!definicao]
>
> Este projeto junta **vetores**, **matrizes**, **derivadas** e **estatística** num programa só. A câmera marca onde a bola aparece em cada quadro do vídeo. O programa descobre de onde ela saiu e com que velocidade, e continua o voo.

> [!analogia] O cão que pega o disco no ar
>
> O disco mal saiu da mão, e o cão já corre para um lugar **onde não há nada**. Ele viu um pedacinho do voo e adivinhou o resto. Se sair cedo demais, corrige no caminho. Quanto mais voo ele vê, menos precisa corrigir.

```animacao
cao-e-disco-matematica
```

## O que sai

O programa grava imagens. Os pontos amarelos são o que a câmera viu. A linha branca é a melhor previsão. A nuvem azul são outros arremessos que **também combinariam** com o que foi visto. No começo, a nuvem é um borrão largo. Quadro a quadro, ela se fecha perto do aro.

```text
este jogador acerta 54%
quadros   passa a (90% dos casos)   chance de entrar
      8   de  155 a  620 cm do centro            54%
     12   de    8 a  147 cm do centro            71%
     16   de    7 a   72 cm do centro            68%
     20   de    7 a   39 cm do centro            55%
     24   de    4 a   18 cm do centro            90%
o que aconteceu: passou a 6 cm. Entrou? sim
```

Com 8 quadros, o programa não sabe quase nada, e responde com a média do jogador. Dizer “não sei” na hora certa deu mais trabalho do que prever.

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Perspectiva | Uma bola perto e uma longe caem no mesmo pixel | A gravidade, que é conhecida, revela a distância |
| Derivada errada | A conta anda para o lado contrário, sem erro nenhum | Conferir a fórmula com a tentativa |
| Vale estreito | A descida do gradiente rasteja por milhares de passos | Um método que salta para o fundo |
| Certeza falsa | “12% de chance”, e a bola entra metade das vezes | Juntar a câmera com o costume do jogador |
| Conta lenta | Um laço por número leva quase um segundo | A mesma conta em tabelas inteiras |

## O caminho

**Ida e volta**

```fluxo
Um arremesso são seis números: três da saída e três da velocidade
A física diz onde a bola está em cada instante
A câmera diz em que pixel ela aparece
O previsor compara com o que foi visto
A derivada diz como corrigir os seis números
Repetindo com tremores sorteados, sai a chance
```

## As pastas

```arvore
arremesso/
├── pyproject.toml
├── arremesso/
│   ├── espaco.py  # vetores e matrizes
│   ├── camera.py  # do mundo para a tela
│   ├── desenho.py  # triângulos, pontos e PNG
│   ├── quadra.py  # aro, tabela, chão e bola
│   ├── previsor.py  # física, derivada e descida
│   ├── estatistica.py  # média, desvio e margem
│   ├── chance.py  # de previsão para porcentagem
│   └── __main__.py  # o programa
├── carga/
│   ├── ingenua.py  # as contas uma a uma
│   └── medir.py
└── testes/
    └── test_arremesso.py
```

Há também um `arremesso/__init__.py` vazio, que faz o Python enxergar a pasta como pacote.

```toml pyproject.toml
[project]
name = "arremesso"
version = "1.0.0"
requires-python = ">=3.13"
dependencies = ["numpy==2.5.5"]

[project.scripts]
arremesso = "arremesso.__main__:main"

[dependency-groups]
dev = ["hypothesis==6.179.0", "pytest==9.2.0"]

[build-system]
requires = ["setuptools>=80"]
build-backend = "setuptools.build_meta"

[tool.setuptools]
packages = ["arremesso"]

[tool.ruff]
line-length = 120
lint.select = ["E", "F", "I", "B", "UP"]
```

A única dependência é o **numpy**, que soma e multiplica tabelas inteiras. A câmera, a eliminação, a descida e a estatística estão escritas aqui, para você ver por dentro.

## Experimente

```bash
python -m venv .venv && source .venv/bin/activate
pip install . && pip install --group dev
arremesso --semente 4
```

Abra a pasta `quadros`. Depois, troque a semente, e aumente o tremor da câmera com `--tremor 3`.

> [!nao] Decorar a fórmula e pular o desenho
>
> Quase toda conta deste projeto cabe num rabisco: uma seta, um triângulo, um morro. Quando algo não fizer sentido, desenhe com números pequenos antes de voltar ao código.

> [!atencao] É um arremesso de laboratório
>
> A bola não gira, não há vento, a câmera está parada e sabemos onde ela está. Os arremessos são sorteados por nós. Numa quadra de verdade, só **achar a bola na imagem** já é um projeto do tamanho deste.
