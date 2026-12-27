> [!definicao]
>
> Organizar é dar a cada pedaço do código **um lugar, um nome e uma prova** de que funciona. Um experimento começa num arquivo só. Quando ele cresce, essas peças evitam que você tenha medo de mexer.

> [!analogia] A mala com bolsinhas
>
> Uma mala com tudo jogado fecha igual a uma mala arrumada. A diferença aparece às onze da noite, no hotel, quando você procura o carregador. Bolsinhas separadas (**módulos**), etiqueta em cada uma (**tipos**) e uma lista conferida antes de sair de casa (**testes**).

```animacao
mala-com-bolsinhas-ml
```

## Módulos e pacotes

Um **módulo** é um arquivo `.py`. Um **pacote** é uma pasta com módulos dentro. O `import` traz o que está lá.

```py medidas.py
"""Contas usadas em mais de um experimento."""

def acuracia(certos, palpites):
    if len(certos) != len(palpites):
        raise ValueError("as listas têm tamanhos diferentes")
    return sum(c == p for c, p in zip(certos, palpites)) / len(certos)

if __name__ == "__main__":
    print("teste rápido:", acuracia([1, 0, 1], [1, 0, 0]))
```

```text
teste rápido: 0.6666666666666666
```

A última parte só roda quando você **executa** o arquivo. Quando outro arquivo o **importa**, ela é ignorada. Sem essa proteção, um simples `import` poderia começar um treino.

```py
from medidas import acuracia

print(acuracia([1, 1, 0, 0], [1, 1, 0, 1]))
```

```text
0.75
```

## Dataclasses, tipos e protocolos

Uma **dataclass** é uma ficha com campos. Você escreve os campos, e Python cria o resto:

```py
from dataclasses import dataclass, replace

@dataclass(frozen=True)          # frozen: não pode ser alterada depois
class Config:
    passo: float = 0.1
    voltas: int = 30
    semente: int = 42

base = Config()
outra = replace(base, passo=0.01)   # uma cópia com um campo trocado
print(base)
print(outra)
print("iguais?", base == outra)
```

```text
Config(passo=0.1, voltas=30, semente=42)
Config(passo=0.01, voltas=30, semente=42)
iguais? False
```

Para configuração, é melhor que um dicionário. Se você digitar `base.paso`, o erro aparece na hora. No dicionário, um nome errado pode virar mais uma chave, em silêncio.

O `: float` é uma **dica de tipo** (*type hint*). Ela documenta e ajuda o editor. Python **não confere** ao executar:

```py
print(Config(passo="rápido"))
```

```text
Config(passo='rápido', voltas=30, semente=42)
```

Passou. Quem acusa é uma ferramenta como o **mypy** ou o próprio editor. Para conferir dados que vêm de fora, há o [Pydantic](https://docs.pydantic.dev) e, para tabelas, o [Pandera](/conceitos/contratos-de-dados-com-pandera).

Um **protocolo** descreve um **comportamento**: “aceito qualquer coisa que tenha estes métodos”.

```py
from typing import Protocol

class Modelo(Protocol):
    def prever(self, texto: str) -> int: ...

class RegraDaPalavra:                    # não precisa herdar nada
    def prever(self, texto: str) -> int:
        return int("parou" in texto)

def contar_urgentes(modelo: Modelo, textos: list[str]) -> int:
    return sum(modelo.prever(t) for t in textos)

print(contar_urgentes(RegraDaPalavra(), ["parou tudo", "uma dúvida"]))
```

```text
1
```

Hoje entra uma regra. Amanhã, um modelo treinado com o mesmo método `prever`. A função que conta não muda.

## Logs, testes e fixtures

O `print` some junto com a janela do terminal. Um **log** leva a hora, a gravidade e pode ir para um arquivo:

```py
import logging, sys

logging.basicConfig(stream=sys.stdout, level=logging.INFO,
                    format="%(levelname)s %(name)s: %(message)s")
log = logging.getLogger("treino")
log.debug("detalhe que quase ninguém quer ver")
log.info("volta %d, perda %.3f", 3, 0.2174)
log.warning("%d linhas sem rótulo foram ignoradas", 12)
```

```text
INFO treino: volta 3, perda 0.217
WARNING treino: 12 linhas sem rótulo foram ignoradas
```

O `debug` não apareceu, porque o nível pedido foi `INFO`. Para investigar um problema, basta trocar o nível.

Um **teste** é uma função que falha se o código se comportar mal. Uma **fixture** prepara o que vários testes precisam. O **pytest** encontra sozinho os arquivos `test_*.py`:

```py test_medidas.py
import pytest
from medidas import acuracia

@pytest.fixture
def respostas():
    return [1, 0, 1, 1]

def test_tudo_certo(respostas):
    assert acuracia(respostas, respostas) == 1.0

def test_metade(respostas):
    assert acuracia(respostas, [1, 0, 0, 0]) == 0.5

def test_tamanhos_diferentes(respostas):
    with pytest.raises(ValueError):
        acuracia(respostas, [1])
```

```bash
python -m pytest -q test_medidas.py | sed 's/ in .*s$//'
```

```text
...                                                                    [100%]
3 passed
```

O `respostas` entre parênteses é o pedido da fixture: o pytest vê o nome, executa a função e entrega o valor. O `sed` só tira o tempo gasto, que muda a cada vez.

> [!sim] Teste as contas, não o acaso
>
> Funções de métrica, de limpeza e de corte de datas têm resposta exata: teste sempre. Para o modelo, teste propriedades: a probabilidade fica entre 0 e 1, a saída tem uma linha por entrada.

> [!atencao] Quando sair do notebook
>
> Copiou a mesma função para o segundo notebook? É o sinal. Leve-a para um módulo e escreva um teste. Uma função com três cópias tem, mais cedo ou mais tarde, três comportamentos.
