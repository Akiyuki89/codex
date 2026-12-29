> [!definicao]
>
> **Detecção como código** é cuidar das regras do jeito que se cuida de um programa: arquivos no Git, revisão, testes automáticos e publicação feita por uma esteira, e não por cliques na tela.

> [!analogia] O caderno de regras do jogo
>
> No recreio, as **regras do pega-pega** mudam toda hora, e cada um lembra de um jeito. A turma resolve: as regras ficam no **caderno**. Quem quer mudar **escreve** e mostra para outro. Antes de valer, jogam **duas rodadas de teste**: uma em que a pessoa deve ser pega e uma em que **não** deve. Só então entra. E dá para folhear e ver **quem** mudou e quando.

```animacao
caderno-de-regras-cy
```

## Uma pasta simples

```arvore
deteccoes/
  regras/
    conta_nova.yml  # uma regra por arquivo
  testes/
    conta_nova.json  # exemplos: deve e não deve
    test_regras.py  # roda todos
```

A regra, em [Sigma](/conceitos/regras-de-deteccao-com-sigma):

```yaml conta_nova.yml
title: Conta criada fora da automação
id: 7a0f7f5e-3c55-4a0b-9d7e-1f6a2c9b4e10
status: test
description: Conta nova no Linux que não veio da automação da equipe.
author: Equipe do portal
date: 2026-12-29
tags: [attack.persistence, attack.t1136.001]
logsource: {product: linux, service: auth}
detection:
  criacao:
    programa: useradd
    mensagem|contains: 'new user'
  automacao:
    autor: ansible
  condition: criacao and not automacao
level: medium
```

E os exemplos dela:

```json conta_nova.json
{
  "deve_disparar": [
    {"programa": "useradd", "autor": "deploy", "mensagem": "new user: name=suporte2, UID=1004"},
    {"programa": "useradd", "autor": null, "mensagem": "new user: name=x, UID=1005"}
  ],
  "nao_deve": [
    {"programa": "useradd", "autor": "ansible", "mensagem": "new user: name=backup, UID=998"},
    {"programa": "sshd", "autor": "deploy", "mensagem": "Accepted publickey for ana"}
  ]
}
```

Os dois grupos são obrigatórios. Uma regra que casa com **tudo** passa em qualquer teste que só pergunte “dispara?”.

## O teste

```py test_regras.py
import json
import sqlite3
from pathlib import Path

import pytest
import yaml
from sigma.backends.sqlite import sqliteBackend
from sigma.collection import SigmaCollection

RAIZ = Path(__file__).parent.parent
REGRAS = sorted((RAIZ / "regras").glob("*.yml"))


def disparou(regra, evento):
    banco = sqlite3.connect(":memory:")
    banco.execute(f"CREATE TABLE logs ({', '.join(evento)})")
    banco.execute(f"INSERT INTO logs VALUES ({', '.join('?' * len(evento))})", list(evento.values()))
    busca = sqliteBackend().convert(SigmaCollection.from_yaml(regra.read_text()))[0]
    return bool(banco.execute(busca.replace("<TABLE_NAME>", "logs")).fetchall())


@pytest.mark.parametrize("regra", REGRAS, ids=lambda r: r.stem)
def test_exemplos(regra):
    exemplos = json.loads((RAIZ / "testes" / f"{regra.stem}.json").read_text())
    assert exemplos["deve_disparar"] and exemplos["nao_deve"]
    for e in exemplos["deve_disparar"]:
        assert disparou(regra, e), f"não disparou: {e}"
    for e in exemplos["nao_deve"]:
        assert not disparou(regra, e), f"disparou à toa: {e}"


@pytest.mark.parametrize("regra", REGRAS, ids=lambda r: r.stem)
def test_ficha_completa(regra):
    ficha = yaml.safe_load(regra.read_text())
    assert {"id", "description", "author", "level", "tags"} <= ficha.keys()
```

Ele traduz a regra para uma busca de verdade, em um banco na memória, e roda contra cada exemplo. Também confere se a ficha está completa.

```text saída
..                                                          [100%]
2 passed in 0.11s
```

## A mudança que parecia inocente

Alguém quis cobrir mais de uma automação e trocou `autor: ansible` por `autor|contains: "e"`. Parece ampliar um pouco. O teste respondeu:

```text saída
AssertionError: não disparou: {'programa': 'useradd', 'autor': 'deploy',
  'mensagem': 'new user: name=suporte2, UID=1004'}
1 failed, 1 passed in 0.10s
```

A conta `deploy` também tem a letra **e**. A regra teria ficado **cega** justamente para a conta do incidente, e o painel mostraria uma bela queda no número de alertas.

## O caminho de uma regra

**Da ideia ao ar**

```fluxo
Um ramo no Git, com a regra e os exemplos
A esteira testa
Outra pessoa revisa: "e se for a manutenção?"
Entra em modo silencioso por uma semana
Quantas vezes tocaria?
Vira alerta
```

O **modo silencioso** registra sem avisar. É onde você descobre o ruído sem castigar ninguém.

## O que pôr na ficha

| Campo | Responde |
| --- | --- |
| `id` | Nunca muda, mesmo se o título mudar |
| `status` | Teste, estável ou aposentada |
| `tags` | Técnica do ATT&CK |
| `level` | Acorda alguém ou vai para a fila? |
| Texto ou link | O [playbook](/conceitos/runbooks-e-playbooks-de-seguranca) de quem atende |

- [ ] Ninguém edita regra direto na tela do SIEM
- [ ] Todo incidente real vira um exemplo novo, sem dados pessoais
- [ ] A esteira tem a permissão mínima no SIEM
- [ ] O repositório é privado

> [!nao] Copiar log real para o teste
>
> O exemplo vai morar no Git para sempre, com nome, endereço e hora de alguém. Troque por dados inventados, mantendo o **formato**.

> [!atencao] Quem muda a regra pode cegar a defesa
>
> O repositório de detecções merece a proteção do código de produção: revisão obrigatória e registro de quem aprovou. Uma exceção de uma linha é uma porta.
