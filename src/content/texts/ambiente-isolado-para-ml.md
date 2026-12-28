> [!definicao]
>
> Um **ambiente virtual** é uma pasta com um Python e as bibliotecas de **um projeto só**. O que você instala ali não aparece em outro lugar, e apagar a pasta desfaz tudo.

> [!analogia] Os aquários separados
>
> Um peixe gosta de água salgada, e outro, de água doce. No mesmo tanque, um dos dois sofre. A solução é **um aquário para cada um**. O projeto antigo precisa do pandas 2, e o novo, do pandas 3. Cada um no seu aquário, e ninguém troca a água do outro.

```animacao
aquarios-separados-ml
```

## Python, venv e pip

Três nomes, três papéis:

- **Python**: o programa que executa o código.
- **venv**: cria o ambiente. Já vem com Python.
- **pip**: baixa e instala bibliotecas do [PyPI](https://pypi.org), o catálogo público.

```bash terminal
python3 -m venv .venv                 # cria a pasta .venv
source .venv/bin/activate             # liga o ambiente neste terminal
python -m pip install --quiet --disable-pip-version-check numpy==2.5.5
python -m pip freeze                  # lista tudo com a versão exata
python -c "import sys; print('isolado?', sys.prefix != sys.base_prefix)"
```

```text
numpy==2.5.5
isolado? True
```

No Windows, a linha de ativar é `.venv\Scripts\activate`. No Debian e no Ubuntu, talvez seja preciso instalar antes o pacote `python3-venv`.

Ativar só muda **este terminal**: a palavra `python` passa a apontar para a pasta `.venv`. Fechou a janela, acabou. Para sair sem fechar, digite `deactivate`.

> [!sim] Prefira python -m pip
>
> Escrever só `pip` pode chamar o instalador de **outro** Python. Com `python -m pip`, a biblioteca vai para o Python que você está usando.

> [!nao] Instalar com sudo
>
> `sudo pip install` mexe no Python do sistema, do qual outros programas dependem. Em sistemas atuais, o próprio pip recusa e avisa que o ambiente é gerenciado de fora.

## uv, pyproject.toml e lockfile

O **pyproject.toml** é o arquivo em que o projeto declara o que **quer**:

```toml pyproject.toml
[project]
name = "previsao-de-tickets"
version = "0.1.0"
requires-python = ">=3.14"
dependencies = [
    "scikit-learn>=1.10",
    "pandas>=3.1",
]

[dependency-groups]
dev = ["pytest>=9", "ipykernel>=7"]
```

“Quero scikit-learn 1.10 **ou mais novo**” ainda deixa espaço. Hoje instala uma versão, e daqui a seis meses, outra. O **lockfile** fecha essa porta: ele anota a versão **exata** de cada biblioteca, inclusive das que vieram de carona.

O **uv** é uma ferramenta que cuida de tudo isso junto: baixa o Python, cria o ambiente, instala e escreve o lockfile, chamado `uv.lock`.

| Comando | Faz |
| --- | --- |
| `uv init meu-projeto` | Cria a pasta com o `pyproject.toml` |
| `uv add scikit-learn` | Acrescenta a dependência, instala e anota no `uv.lock` |
| `uv sync` | Deixa o ambiente igual ao que está anotado |
| `uv run python treino.py` | Atualiza o ambiente e executa dentro dele |
| `uv run --locked …` | Dá erro se o `uv.lock` estiver desatualizado, em vez de alterá-lo |
| `uv lock --upgrade-package pandas` | Sobe só uma biblioteca |

Guarde o `pyproject.toml` e o `uv.lock` no Git. A pasta `.venv` fica **fora**: ela é grande e pode ser refeita.

| Escolha | Quando |
| --- | --- |
| venv + pip | Você quer só o que já vem com Python |
| uv | Projeto com mais gente, ou que precisa ser refeito igual |

Os comandos do uv vêm da [documentação oficial](https://docs.astral.sh/uv/). Existem outras ferramentas, como Poetry e conda. A ideia de “o que quero” e “o que ficou instalado” é a mesma.

## Kernel do Jupyter e ambiente do terminal

O **Jupyter** abre **notebooks**: páginas que misturam texto, código e resultado. Quem executa o código é um processo à parte, o **kernel**.

Aqui mora o erro mais comum de quem começa. Você instala a biblioteca no terminal, abre o notebook e recebe `ModuleNotFoundError`. O motivo: o kernel é **outro Python**.

Para descobrir, rode isto nos **dois** lugares e compare:

```py
import sys
print(sys.prefix)      # a pasta do ambiente em uso
```

Se as pastas forem diferentes, registre o seu ambiente como kernel. Com o ambiente ligado:

```bash terminal
python -m pip install ipykernel
python -m ipykernel install --user --name previsao-de-tickets
```

Depois, escolha `previsao-de-tickets` no menu de kernels do notebook. Dentro de um notebook, prefira `%pip install` a `!pip install`: o primeiro instala no Python do kernel.

> [!atencao] Não conserte um ambiente quebrado
>
> Depois de várias tentativas de instalar e desinstalar, ninguém mais sabe o que há ali. Apague a pasta `.venv` e crie de novo a partir do arquivo de dependências. Se isso der medo, é sinal de que alguma biblioteca foi instalada sem ser anotada.
