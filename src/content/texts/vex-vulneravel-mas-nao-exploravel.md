> [!definicao]
>
> **VEX** (*Vulnerability Exploitability eXchange*) é um documento que diz, para cada falha conhecida, se **o seu produto** é afetado. O [SBOM](/conceitos/sbom-na-pratica) diz “a peça está aqui”. O VEX completa: “e, neste produto, ela não oferece perigo, por este motivo”.

> [!analogia] A janela que dá para o poço
>
> O vistoriador anota: “janela sem trinco”. É verdade. Só que ela fica no quinto andar, tem grade e dá para um poço fechado. Você escreve ao lado: **“sem risco: grade fixa”**. No dia em que tirarem a grade, a nota deixa de valer, e alguém precisa lembrar disso.

```animacao
janela-para-o-poco
```

## As quatro situações

| Situação | Quer dizer |
| --- | --- |
| `affected` | sim, atinge. Diga o que fazer |
| `fixed` | atingia; nesta versão, corrigido |
| `not_affected` | não atinge. **Diga por quê** |
| `under_investigation` | ainda olhando |

A última é honesta e útil. No primeiro dia de uma falha famosa, “estamos vendo” acalma mais que o silêncio.

## Os motivos aceitos

Para `not_affected`, há uma lista fixa:

| Motivo | Exemplo |
| --- | --- |
| `component_not_present` | a peça nem está lá; a ferramenta errou |
| `vulnerable_code_not_present` | está, mas sem a parte ruim |
| `vulnerable_code_not_in_execute_path` | a parte ruim existe e nunca é chamada |
| `vulnerable_code_cannot_be_controlled_by_adversary` | é chamada, e ninguém de fora escolhe o que entra |
| `inline_mitigations_already_exist` | há uma proteção na frente |

## Um caso de verdade

O portal usa `jinja2 3.1.4`, que monta páginas a partir de modelos. O banco público lista três falhas. Uma delas, a **CVE-2024-56201**, só importa, segundo o próprio aviso, em sistemas que executam modelos escritos por **gente de fora**, e em que essa pessoa escolhe também o nome do arquivo.

Os nossos modelos estão no repositório, escritos por nós. Então, “não afetado”? Só se der para **provar**, e se a prova continuar valendo amanhã:

```py prova.py
import ast
import sys
from pathlib import Path

PERIGO = {"from_string", "Template", "compile_templates", "SandboxedEnvironment"}
achados = []
for arquivo in Path("portal").rglob("*.py"):
    for no in ast.walk(ast.parse(arquivo.read_text())):
        if not isinstance(no, ast.Call):
            continue
        nome = getattr(no.func, "attr", getattr(no.func, "id", ""))
        if nome in PERIGO:
            achados.append(f"{arquivo}:{no.lineno} usa {nome}")
        if nome == "get_template" and not isinstance(no.args[0], ast.Constant):
            achados.append(f"{arquivo}:{no.lineno} o nome do modelo não é fixo")
print("\n".join(achados) or "modelos fixos, só do repositório")
sys.exit(bool(achados))
```

O resultado:

```text saída
modelos fixos, só do repositório
```

## O documento

```json portal.vex.json
{
  "@context": "https://openvex.dev/ns/v0.2.0",
  "@id": "https://escola.example/vex/portal-2.4.1",
  "author": "Eva, Escola",
  "timestamp": "2026-12-30T14:00:00-03:00",
  "version": 1,
  "statements": [
    {
      "vulnerability": { "name": "CVE-2024-56201" },
      "products": [ { "@id": "pkg:generic/portal@2.4.1" } ],
      "status": "not_affected",
      "justification": "vulnerable_code_cannot_be_controlled_by_adversary",
      "impact_statement": "Todos os modelos estão no repositório. Conferido por prova.py a cada mudança."
    },
    {
      "vulnerability": { "name": "CVE-2025-27516" },
      "products": [ { "@id": "pkg:generic/portal@2.4.1" } ],
      "status": "under_investigation"
    }
  ]
}
```

É o formato **OpenVEX**. O CycloneDX e o CSAF também sabem dizer o mesmo.

## Aplicar

Este programa cruza os achados da [conferência de peças](/conceitos/sca-a-biblioteca-vulneravel) com o documento. E só aceita o que é da **versão certa**:

```py aplica.py
import json
import sys

produto = sys.argv[1]
achados = ["CVE-2024-56201", "CVE-2024-56326", "CVE-2025-27516"]
ditos = {}
for s in json.load(open("portal.vex.json"))["statements"]:
    if produto in [p["@id"] for p in s["products"]]:
        if s["status"] == "not_affected" and not (s.get("justification") or s.get("impact_statement")):
            sys.exit("afirmação sem motivo")
        ditos[s["vulnerability"]["name"]] = s

abertos = 0
for cve in achados:
    s = ditos.get(cve, {"status": "ninguém olhou"})
    resolvido = s["status"] in ("not_affected", "fixed")
    abertos += not resolvido
    print(f"{cve:<16} {'fora' if resolvido else 'ABERTO':<7} {s['status']}")
print(f"{produto}: {abertos} em aberto")
```

O resultado:

```text saída
CVE-2024-56201   fora    not_affected
CVE-2024-56326   ABERTO  ninguém olhou
CVE-2025-27516   ABERTO  under_investigation
pkg:generic/portal@2.4.1: 2 em aberto

CVE-2024-56201   ABERTO  ninguém olhou
CVE-2024-56326   ABERTO  ninguém olhou
CVE-2025-27516   ABERTO  ninguém olhou
pkg:generic/portal@2.5.0: 3 em aberto
```

Na 2.5.0, os três voltaram. É o certo: ninguém afirmou nada sobre ela. Quem renova a afirmação precisa olhar de novo.

## Quando a verdade muda

Duas semanas depois, alguém cria um recurso: a professora escreve o próprio modelo de aviso.

```text saída
portal/paginas.py:11 usa from_string
```

A prova **reprovou**, e a esteira para. A afirmação do documento deixou de ser verdadeira naquele instante. Sem essa conferência, o portal ficaria exposto com um papel assinado dizendo que não.

## Usar com juízo

- Se atualizar leva dez minutos, **atualize**. O documento é para quando não dá, ou quando são cem produtos.
- “Não é explorável” é uma afirmação forte. Duas pessoas assinam.
- Ao receber o VEX de um fornecedor, veja quem assinou e se é da sua versão. As ferramentas escondem o que ele mandar esconder.

- [ ] Motivo da lista e uma frase explicando
- [ ] Produto **com** versão
- [ ] Prova automática, quando der
- [ ] Revisão a cada versão
- [ ] Escondidos continuam visíveis em uma lista à parte

> [!nao] O tapete
>
> Usar “não afetado” para limpar o relatório antes da auditoria. Quando o incidente vier, haverá um documento com data e nome dizendo que estava tudo bem.

> [!atencao] Comece pelas que incomodam
>
> Cinco falhas aparecem toda semana e ninguém resolve? São as primeiras candidatas: ou se corrige, ou se explica.
