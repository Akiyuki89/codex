> [!definicao]
>
> **SCA** (*software composition analysis*) confere as **peças de terceiros** do seu programa em bancos públicos de falhas. Você entrega nome e versão; ele devolve o que se sabe contra ela. Um desses bancos é o **OSV**, aberto e gratuito, mantido pelo Google com dados de muitos projetos.

> [!analogia] O recall do liquidificador
>
> Você comprou um liquidificador há dois anos, e ele funciona. Hoje a fabricante anunciou que a tampa daquele **modelo** solta. O aparelho não mudou; o que mudou foi o que se **sabe** sobre ele. Quem anotou o modelo descobre em um minuto.

```animacao
recall-do-liquidificador
```

## Perguntar ao banco

O portal usa três peças, com versões travadas:

```text requirements.txt
jinja2==3.1.4
markupsafe==3.0.2
idna==3.11
```

```py pecas.py
import json
import re
import urllib.request

FORCA = {"CRITICAL": "crítica", "HIGH": "alta", "MODERATE": "média", "LOW": "baixa"}

def pergunta(nome, versao):
    corpo = json.dumps({"package": {"name": nome, "ecosystem": "PyPI"}, "version": versao})
    pedido = urllib.request.Request("https://api.osv.dev/v1/query", corpo.encode())
    with urllib.request.urlopen(pedido, timeout=20) as r:
        return json.load(r).get("vulns", [])

total = 0
for linha in open("requirements.txt"):
    nome, versao = re.match(r"([\w.-]+)==(\S+)", linha).groups()
    falhas = pergunta(nome, versao)
    print(f"{nome} {versao}: {len(falhas)} registros")
    grupos = {}
    for f in falhas:                       # a mesma falha aparece com vários nomes
        nomes = {f["id"], *f.get("aliases", [])}
        chave = min((n for n in nomes if n.startswith("CVE-")), default=f["id"])
        grupos.setdefault(chave, []).append(f)
    for cve, fs in sorted(grupos.items()):
        nota = next((n for f in fs if (n := f.get("database_specific", {}).get("severity"))), None)
        conserto = sorted({e["fixed"] for f in fs for a in f["affected"] for r in a.get("ranges", [])
                           for e in r["events"] if "fixed" in e and len(e["fixed"]) < 20})
        print(f"   {cve:<16} {FORCA.get(nota, 'sem nota'):<8} corrigida em {', '.join(conserto) or '-'}")
        total += 1
print(f"falhas distintas: {total}")
raise SystemExit(1 if total else 0)
```

O resultado:

```text saída
jinja2 3.1.4: 6 registros
   CVE-2024-56201   média    corrigida em 3.1.5
   CVE-2024-56326   média    corrigida em 3.1.5
   CVE-2025-27516   média    corrigida em 3.1.6
markupsafe 3.0.2: 0 registros
idna 3.11: 2 registros
   CVE-2026-45409   média    corrigida em 3.15
falhas distintas: 4
```

Repare em dois números: o banco devolveu **mais registros** do que há falhas. A mesma falha tem um nome no CVE, outro no GitHub e outro na lista do Python. Quem não junta conta em dobro e assusta à toa.

Esta consulta foi feita em 30 de dezembro de 2026. Amanhã, com o mesmo arquivo, a resposta pode ser outra. Daí a regra:

:::nota
Rode a cada mudança **e** todo dia, mesmo sem mudança nenhuma. O código parado envelhece.
:::

No dia a dia, use as prontas: `pip-audit`, `npm audit`, `osv-scanner`, `govulncheck` (Go), Trivy, Dependabot. Elas leem o arquivo de travas, que inclui as **indiretas**.

## Consertar

O maior número da lista resolve todas:

```bash
sed -i 's/jinja2==3.1.4/jinja2==3.1.6/' requirements.txt
```

```text saída
jinja2 3.1.6: 0 registros
markupsafe 3.0.2: 0 registros
idna 3.11: 2 registros
   CVE-2026-45409   média    corrigida em 3.15
falhas distintas: 1
```

As três do `jinja2` sumiram, e a do `idna` continua. O conserto dela é outra versão, 3.15, e é outra mudança, com outro teste. Atualizar uma peça por vez deixa claro quem quebrou, se algo quebrar.

## Quando a lista é longa

```ramos
Chegou um aviso
Já está sendo explorada, segundo o catálogo KEV? | hoje
O seu programa usa a parte com defeito? | se sim, esta semana
Há correção sem quebrar nada? | na rotina semanal, junto das outras
Não há correção | reduza o alcance, anote e reveja em 30 dias
Só é usada nos testes, nunca vai ao ar | rotina, sem pressa
```

Algumas ferramentas respondem à segunda pergunta sozinhas: seguem as chamadas do seu código e dizem se ele **chega** à função com defeito. O `govulncheck` faz isso para Go. Quando a resposta é “não chega”, registre em um [VEX](/conceitos/vex-vulneravel-mas-nao-exploravel).

## A indireta

A falha está em uma peça que você nem conhece, trazida por outra. Nesta ordem:

1. atualize a **direta** que a traz;
2. se ela ainda não atualizou, force a versão da indireta (`overrides` no npm, `constraints` no pip) e **teste**;
3. abra um aviso no projeto da direta;
4. anote para remover o ajuste depois.

## Barrar na entrada

O melhor momento é quando a peça **entra**. No GitHub, a ação *dependency-review* compara o pedido com a base e reprova só se a mudança **traz** uma peça ruim:

```yaml
      - uses: actions/dependency-review-action@bbc44d14a204704ccc493733616cd1e93a0321ec # v5
        with:
          fail-on-severity: high
          deny-licenses: AGPL-3.0-only
```

Ela também confere **licenças**, um risco de outro tipo: jurídico.

## O que o SCA não sabe

- Falhas que ninguém publicou.
- Um pacote **malicioso** de ontem à noite. Para isso, [travas e espera](/conceitos/pacotes-falsos-typosquatting-e-confusao-de-dependencia).
- Código copiado e colado para dentro do seu, sem nome nem versão.

- [ ] Arquivo de travas no repositório
- [ ] Conferência no pedido e todo dia
- [ ] Reprova só peça **nova** com falha alta
- [ ] Prazo por gravidade, escrito
- [ ] Alguém olha os avisos toda semana

> [!nao] “Zero vulnerabilidades” como meta
>
> Uma peça sem correção disponível deixa a esteira vermelha para sempre, e as pessoas aprendem a ignorar o vermelho. Meta boa: nenhuma **explorável** além do prazo.

> [!atencao] A mais segura é a que saiu
>
> Antes de atualizar, pergunte se ainda é usada. Remover fecha todas as falhas dela, inclusive as futuras.
