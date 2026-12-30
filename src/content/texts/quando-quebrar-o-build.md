> [!definicao]
>
> **Quebrar o build** é fazer a esteira parar e recusar a mudança. O ponto em que isso é decidido chama-se *gate*, portão. A arte está em escolher **o que** merece parar o trabalho de alguém.

> [!analogia] O freio de emergência do trem
>
> Ele para o trem inteiro. Serve para uma pessoa na linha, e não para um papel de bala no chão. Se puxarem o freio por causa de cada papel, em uma semana alguém o amarra com arame. No dia em que houver uma pessoa na linha, ele não vai funcionar.

```animacao
freio-de-emergencia
```

## Quatro perguntas

Só para quando as quatro têm “sim”:

1. É **novo**? Entrou com esta mudança.
2. É **certo**? A regra quase nunca erra.
3. É **grave** aqui? Alcança algo que importa.
4. Dá para **consertar** agora? Há correção, e a pessoa sabe qual.

| Achado | Novo | Certo | Grave | Conserto | Decisão |
| --- | --- | --- | --- | --- | --- |
| chave de produção no código | sim | sim | sim | sim | **para** |
| SQL montado, em arquivo novo | sim | sim | sim | sim | **para** |
| falha alta em peça de 2 anos atrás | não | sim | sim | sim | avisa, prazo de 7 dias |
| falha alta sem correção publicada | sim | sim | sim | não | avisa, revê em 30 dias |
| cabeçalho faltando em página interna | sim | sim | não | sim | avisa |

Há uma exceção à primeira pergunta: falha **em exploração** no mundo para tudo, mesmo antiga.

## O portão

```text achados.json
[
  {"id": "chave-da-escola", "onde": "portal/pag.py:4", "novo": true, "certo": true, "nivel": "alta", "conserto": true},
  {"id": "sql-montado", "onde": "portal/novo.py:2", "novo": true, "certo": true, "nivel": "alta", "conserto": true},
  {"id": "CVE-2026-0001", "onde": "calendario 4.1", "novo": false, "certo": true, "nivel": "alta", "conserto": true},
  {"id": "CVE-2026-0002", "onde": "imagens 2.0", "novo": false, "certo": true, "nivel": "alta", "conserto": true, "explorada": true},
  {"id": "CVE-2026-0003", "onde": "pdf 7.3", "novo": true, "certo": true, "nivel": "alta", "conserto": false},
  {"id": "sem-csp", "onde": "/interno", "novo": true, "certo": true, "nivel": "baixa", "conserto": true}
]
```

```text excecoes.json
[
  {"id": "sql-montado", "onde": "portal/novo.py:2", "dono": "Duda", "motivo": "tabela fixa, sem entrada", "ate": "2027-01-15"},
  {"id": "CVE-2026-0002", "onde": "imagens 2.0", "dono": "Beto", "motivo": "aguardando a festa", "ate": "2026-12-20"}
]
```

(Os números CVE são inventados.)

```py portao.py
import json
import sys
from datetime import date

HOJE = date(2026, 12, 30)
achados = json.load(open("achados.json"))
excecoes = {(e["id"], e["onde"]): e for e in json.load(open("excecoes.json"))}
parou = False

for a in achados:
    para = a.get("explorada") or all((a["novo"], a["certo"], a["nivel"] == "alta", a["conserto"]))
    nota = ""
    e = excecoes.get((a["id"], a["onde"]))
    if para and e:
        if date.fromisoformat(e["ate"]) >= HOJE:
            para, nota = False, f"exceção de {e['dono']} até {e['ate']}"
        else:
            nota = f"a exceção de {e['dono']} venceu em {e['ate']}"
    parou |= bool(para)
    print(f"{'PARA' if para else 'avisa':<6} {a['id']:<16} {a['onde']:<17} {nota}".rstrip())

sys.exit(1 if parou else 0)
```

O resultado:

```text saída
PARA   chave-da-escola  portal/pag.py:4
avisa  sql-montado      portal/novo.py:2  exceção de Duda até 2027-01-15
avisa  CVE-2026-0001    calendario 4.1
PARA   CVE-2026-0002    imagens 2.0       a exceção de Beto venceu em 2026-12-20
avisa  CVE-2026-0003    pdf 7.3
avisa  sem-csp          /interno
```

A do Beto **venceu**, e ninguém precisou lembrar. A exceção mais perigosa é a que vira permanente sem que alguém tenha decidido isso.

## O que uma exceção precisa ter

- [ ] O achado **e** o lugar (não vale para o projeto todo)
- [ ] Uma pessoa, com nome
- [ ] O motivo, em uma frase
- [ ] Data de validade, no máximo 90 dias
- [ ] Aprovação de alguém que não seja o autor

Ela fica em um arquivo no repositório. Assim, passa por revisão e deixa história.

## A saída de emergência

Produção caiu às 2h, o conserto está pronto, e o portão barra por outra coisa. Se não houver um jeito **oficial** de passar, alguém inventará um. Combine: duas pessoas aprovam, a passagem fica registrada, e um chamado se abre sozinho para resolver no dia útil seguinte.

Segredo no código **não** tem saída de emergência.

## Ligar sem guerra

| Semana | O portão |
| --- | --- |
| 1–2 | mede calado. Quantas vezes pararia? |
| 3–4 | comenta no pedido, sem parar |
| 5 | para, só para segredos |
| 7 em diante | uma regra nova por vez, avisada antes |

Se na medição ele pararia metade dos pedidos, a regra está errada, e não as pessoas.

## Três números

- **Paradas à toa**: deu exceção porque a ferramenta errou. Queremos menos de 1 em 20.
- **Tempo até destravar**: menos de uma hora, com a mensagem ajudando.
- **Passagens de emergência**: se sobem, o portão está duro demais, ou o time está sem tempo.

> [!nao] Portão que só olha a nota
>
> “CVSS 9 ou mais, barra.” Uma falha 9,8 em uma peça que só roda nos testes para a escola inteira, e uma 6,5 em exploração no portal passa. Olhe [o conjunto](/conceitos/juntar-os-achados-e-priorizar).

> [!atencao] Escreva quem chamar
>
> A última linha de toda reprovação deveria ser: “Dúvida? Fale com Fulana, canal tal.” Metade da raiva some com essa linha.
