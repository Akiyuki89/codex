> [!definicao]
>
> **JSONL** (*JSON Lines*) é um arquivo em que **cada linha** é um objeto JSON completo. Nesta prática, você escreve um leitor **em fluxo**: ele lê uma linha, entrega o evento e passa para a próxima.

> [!analogia] A catraca do ônibus
>
> Passa uma pessoa por vez. Quem tem bilhete válido entra. Quem está com o bilhete rasgado sai da fila e fala com o cobrador, que **anota**. A catraca não precisa saber quantas pessoas há na rua, e a fila não para por causa de um bilhete ruim.

```animacao
catraca-de-eventos-ml
```

## O desafio

Implemente um leitor de eventos JSONL em fluxo, com testes para **linha vazia**, **evento inválido** e **arquivo grande**.

Um evento válido tem três campos: `conta`, `tipo` e `quando`.

## O que preparar

Só a biblioteca padrão e o pytest. Decida antes o que fazer em cada caso:

| Situação | Decisão |
| --- | --- |
| Linha em branco | Ignorar em silêncio |
| JSON quebrado | Rejeitar, guardando linha e motivo |
| Campo faltando | Rejeitar, guardando linha e motivo |
| Muitas rejeições | Parar: provavelmente o arquivo está errado |

## O leitor

```py eventos.py
"""Leitor de eventos JSONL, uma linha por vez."""
import json

CAMPOS = ("conta", "tipo", "quando")

def ler_eventos(caminho, rejeitados, max_rejeitados=100):
    with open(caminho, encoding="utf-8") as arquivo:
        for numero, linha in enumerate(arquivo, start=1):
            if not linha.strip():
                continue
            try:
                evento = json.loads(linha)
                if not isinstance(evento, dict):
                    raise ValueError("não é um objeto")
                faltam = [c for c in CAMPOS if c not in evento]
                if faltam:
                    raise ValueError(f"falta {', '.join(faltam)}")
            except ValueError as erro:
                rejeitados.append((numero, str(erro)))
                if len(rejeitados) > max_rejeitados:
                    raise RuntimeError(f"rejeições demais, até a linha {numero}")
                continue
            yield evento
```

O erro de JSON quebrado se chama `JSONDecodeError`, e ele **é um** `ValueError`. Por isso, um `except` só cobre os dois casos.

Agora, um arquivo com todos os problemas:

```py
from eventos import ler_eventos

linhas = [
    '{"conta": "acme", "tipo": "login", "quando": "2026-03-01T10:00:00Z"}',
    '',
    '{"conta": "beta", "tipo": "login"',
    '{"conta": "beta", "tipo": "compra"}',
    '[1, 2, 3]',
    '{"conta": "zeta", "tipo": "login", "quando": "2026-03-01T11:30:00Z"}',
]
with open("eventos.jsonl", "w", encoding="utf-8") as f:
    f.write("\n".join(linhas))

rejeitados = []
for evento in ler_eventos("eventos.jsonl", rejeitados):
    print("ok:", evento["conta"], evento["quando"])
for numero, motivo in rejeitados:
    print(f"linha {numero}: {motivo}")
```

```text
ok: acme 2026-03-01T10:00:00Z
ok: zeta 2026-03-01T11:30:00Z
linha 3: Expecting ',' delimiter: line 2 column 1 (char 34)
linha 4: falta quando
linha 5: não é um objeto
```

Na linha 3, a mensagem do JSON fala em “line 2”. É a contagem **dentro do pedaço** que o `json` recebeu, que termina com uma quebra de linha. O número que serve para abrir o arquivo é o nosso, o 3.

## Os testes

O `tmp_path` é uma fixture que já vem no pytest: uma pasta temporária, nova a cada teste. O `tracemalloc`, da biblioteca padrão, mede a memória que Python pediu.

```py test_eventos.py
import json, tracemalloc
import pytest
from eventos import ler_eventos

BOM = json.dumps({"conta": "acme", "tipo": "login", "quando": "2026-03-01"})

@pytest.fixture
def escrever(tmp_path):
    def _escrever(texto):
        caminho = tmp_path / "e.jsonl"
        caminho.write_text(texto, encoding="utf-8")
        return caminho
    return _escrever

def test_linha_vazia_e_ignorada(escrever):
    rejeitados = []
    eventos = list(ler_eventos(escrever(f"\n{BOM}\n   \n{BOM}\n"), rejeitados))
    assert len(eventos) == 2
    assert rejeitados == []

def test_evento_invalido_aponta_a_linha(escrever):
    rejeitados = []
    eventos = list(ler_eventos(escrever(f'{BOM}\n{{"conta": \n{BOM}'), rejeitados))
    assert len(eventos) == 2
    assert [numero for numero, _ in rejeitados] == [2]

def test_rejeicoes_demais_param_tudo(escrever):
    with pytest.raises(RuntimeError):
        list(ler_eventos(escrever("ruim\n" * 5), [], max_rejeitados=3))

def test_arquivo_grande_cabe_em_pouca_memoria(escrever):
    caminho = escrever((BOM + "\n") * 200_000)
    assert caminho.stat().st_size > 10_000_000        # mais de 10 MB
    tracemalloc.start()
    total = sum(1 for _ in ler_eventos(caminho, []))
    _, pico = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    assert total == 200_000
    assert pico < 1_000_000                           # menos de 1 MB
```

```bash
python -m pytest -q test_eventos.py | sed 's/ in .*s$//'
```

```text
....                                                                   [100%]
4 passed
```

## O que concluir

- O arquivo tem mais de 10 MB, e o pico ficou abaixo de 1 MB. A memória depende do tamanho de **uma linha**, e não do arquivo.
- Todo evento ruim deixou rastro: o número da linha e o motivo. Dá para abrir o arquivo e olhar.
- O limite de rejeições transforma um desastre silencioso, como receber um arquivo no formato errado, numa parada com mensagem.

## Limitação

O leitor confere se o campo **existe**, e não se o valor **faz sentido**. Um `quando` igual a `"ontem"` passaria. Ele também não percebe eventos repetidos. Esses dois cuidados chegam em [contratos de dados](/conceitos/contratos-de-dados-com-pandera) e em [tempo do evento](/conceitos/tempo-do-evento-e-da-ingestao). E, se alguém gravar uma linha de vários gigabytes, ela terá de caber na memória.

## Vá além

1. Leia arquivos comprimidos: troque `open` por `gzip.open(caminho, "rt")` quando o nome terminar em `.gz`.
2. Transforme o evento numa dataclass e confira se `quando` é uma data válida.
3. Junte com o `em_lotes` do artigo sobre [geradores](/conceitos/fluxo-em-python-para-ml) e grave de mil em mil.

> [!atencao] Troque list por for e veja o efeito
>
> Escrever `list(ler_eventos(...))` traz tudo para a memória e joga fora a vantagem do gerador. Nos testes pequenos, tudo bem. No arquivo de verdade, percorra com `for`. Um único `list` no meio do caminho desfaz o fluxo inteiro.
