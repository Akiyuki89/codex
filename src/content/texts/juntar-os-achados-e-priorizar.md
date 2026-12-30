> [!definicao]
>
> **Juntar os achados** é reunir o resultado de todas as ferramentas em uma lista só, sem repetição. **Priorizar** é decidir a ordem. Sem isso, cada ferramenta vira uma aba aberta que ninguém visita.

> [!analogia] A lista de compras da casa
>
> O pai anotou “leite”. A filha, “leite integral”. O avô, “aquele da caixa azul”. São um item. Na hora de sair, você não vai em ordem alfabética: vai primeiro ao que acaba **hoje**, e agrupa pelo **corredor**.

```animacao
lista-de-compras
```

## O que chega

Cada ferramenta fala a sua língua. O **SARIF** é um formato comum, em JSON, que muitas sabem produzir. Aqui, já traduzido para o mínimo (os números CVE são inventados):

```text achados.json
[
  {"de": "trivy", "cve": "CVE-2026-1111", "peca": "pdf-facil 7.1", "onde": "portal", "nota": 9.8, "conserto": "pdf-facil 7.3"},
  {"de": "osv", "cve": "CVE-2026-1111", "peca": "pdf-facil 7.1", "onde": "portal", "nota": 9.8, "conserto": "pdf-facil 7.3"},
  {"de": "trivy", "cve": "CVE-2026-1112", "peca": "pdf-facil 7.1", "onde": "portal", "nota": 5.3, "conserto": "pdf-facil 7.3"},
  {"de": "trivy", "cve": "CVE-2026-2222", "peca": "testador 2.0", "onde": "ferramentas", "nota": 9.9, "conserto": "testador 2.1"},
  {"de": "osv", "cve": "CVE-2026-3333", "peca": "sessao 1.4", "onde": "portal", "nota": 6.5, "conserto": "sessao 1.5"},
  {"de": "semgrep", "regra": "sql-montado", "peca": "cantina/venda.py", "onde": "cantina", "nota": 8.0, "conserto": "usar parâmetro"},
  {"de": "zap", "regra": "sem-csp", "peca": "/entrar", "onde": "portal", "nota": 4.0, "conserto": "cabeçalho no Nginx"}
]
```

E o que **nós** sabemos, e nenhuma ferramenta sabe:

```text contexto.json
{
  "onde": {
    "portal": {"na_internet": true, "dados": "crianças", "dono": "Eva"},
    "cantina": {"na_internet": false, "dados": "vendas", "dono": "Beto"},
    "ferramentas": {"na_internet": false, "dados": "nenhum", "dono": "Leo"}
  },
  "exploradas": ["CVE-2026-3333"],
  "chance": {"CVE-2026-1111": 0.41, "CVE-2026-1112": 0.01, "CVE-2026-2222": 0.02, "CVE-2026-3333": 0.88}
}
```

`exploradas` vem do catálogo **KEV**, e `chance`, do **EPSS**. Os dois estão explicados em [gestão de vulnerabilidades](/conceitos/gestao-de-vulnerabilidades-cve-cvss-e-epss).

## Juntar e ordenar

```py junta.py
import json

achados, ctx = json.load(open("achados.json")), json.load(open("contexto.json"))

unicos = {}
for a in achados:                                         # mesma falha, mesmo lugar = um item
    chave = (a.get("cve") or a["regra"], a["peca"], a["onde"])
    unicos.setdefault(chave, {**a, "vista_por": set()})["vista_por"].add(a["de"])

def nivel(a):
    lugar = ctx["onde"][a["onde"]]
    if a.get("cve") in ctx["exploradas"]:
        return 1 if lugar["na_internet"] else 2
    if a["nota"] >= 7 and lugar["na_internet"]:
        return 2 if ctx["chance"].get(a.get("cve"), 0.5) >= 0.1 else 3
    if a["nota"] >= 7 and lugar["dados"] != "nenhum":
        return 3
    return 4

PRAZO = {1: "2 dias", 2: "7 dias", 3: "30 dias", 4: "rotina"}
tarefas = {}
for a in unicos.values():                                 # um conserto = uma tarefa
    t = tarefas.setdefault((a["onde"], a["conserto"]), {"nivel": 9, "resolve": 0, "maior": 0})
    t["nivel"], t["resolve"] = min(t["nivel"], nivel(a)), t["resolve"] + 1
    t["maior"] = max(t["maior"], a["nota"])

print(f"{len(achados)} linhas -> {len(unicos)} achados -> {len(tarefas)} tarefas\n")
print("prazo    dono  nota  conserto")
for (onde, conserto), t in sorted(tarefas.items(), key=lambda x: (x[1]["nivel"], -x[1]["maior"])):
    print(f"{PRAZO[t['nivel']]:<8} {ctx['onde'][onde]['dono']:<5} {t['maior']:<5} {conserto} ({onde}, resolve {t['resolve']})")
```

O resultado:

```text saída
7 linhas -> 6 achados -> 5 tarefas

prazo    dono  nota  conserto
2 dias   Eva   6.5   sessao 1.5 (portal, resolve 1)
7 dias   Eva   9.8   pdf-facil 7.3 (portal, resolve 2)
30 dias  Beto  8.0   usar parâmetro (cantina, resolve 1)
rotina   Leo   9.9   testador 2.1 (ferramentas, resolve 1)
rotina   Eva   4.0   cabeçalho no Nginx (portal, resolve 1)
```

Olhe a coluna **nota**. A primeira da lista tem 6,5. A de 9,9 ficou quase no fim. Quem ordenasse pela nota passaria a semana atualizando uma ferramenta de teste, enquanto a falha **em uso por invasores** esperaria no portal.

## As decisões estão escritas

A função `nivel` tem dez linhas, e qualquer pessoa consegue discordar dela. Isso é uma qualidade. Uma “nota de risco 87”, vinda de uma caixa fechada, ninguém consegue discutir nem explicar à diretora.

Esse jeito de decidir por perguntas, em vez de somar pontos, tem um primo famoso: o **SSVC**, da Carnegie Mellon e da CISA.

## Agrupar pelo conserto

Três linhas sobre `pdf-facil` viraram **uma** tarefa. Um time não resolve “CVE-2026-1112”; ele atualiza uma peça. Escreva a tarefa como ação: “Subir o pdf-facil para 7.3”.

Às vezes o conserto é maior ainda: atualizar a imagem base fecha oitenta achados.

## A semana

| Dia | O quê | Quanto tempo |
| --- | --- | --- |
| todo dia | nível 1 novo? alguém é avisado na hora | automático |
| segunda | escolher as tarefas da semana | 15 min |
| sexta | fechar, adiar com motivo ou marcar como [não afetado](/conceitos/vex-vulneravel-mas-nao-exploravel) | 15 min |

Reserve uma parte fixa do tempo do time, algo como 10% a 15%. Sem reserva, segurança disputa com cada pedido novo, e perde.

## Os números que ajudam

- **Tempo até corrigir**, por nível. É o principal.
- **Vencidos**: quantos passaram do prazo.
- **Reabertos**: voltou? Falta um [teste](/conceitos/testes-de-seguranca-automatizados).

O total de achados abertos quase não diz nada: ligue uma ferramenta nova, e ele dobra.

## Ferramenta para isso

Comece com uma planilha e o programa acima. Quando não couber mais, o **DefectDojo** (livre) recebe resultados de mais de cem ferramentas, tira as repetições e guarda a história. O GitHub junta o que chega em SARIF, na aba de segurança.

- [ ] Um lugar só
- [ ] Repetição removida pela falha **e** pelo lugar
- [ ] Tabela de contexto: exposto? que dados? quem é o dono?
- [ ] Prazo por nível, combinado com a direção
- [ ] Reunião curta e fixa

> [!nao] Mandar o relatório de 90 páginas
>
> Ninguém lê. Mande **três** tarefas, com dono e prazo. Na semana seguinte, mais três.

> [!atencao] Sistema sem dono
>
> Se um achado não tem para quem ir, o achado mais importante é esse. Encontre o dono antes de falar da falha.
