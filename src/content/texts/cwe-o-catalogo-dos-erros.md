> [!definicao]
>
> O **CWE** (*Common Weakness Enumeration*) é um catálogo de **tipos de erro** que levam a falhas de segurança. Cada tipo tem um número. Quem mantém é a MITRE, com apoio do governo dos Estados Unidos.

> [!analogia] O dicionário de defeitos da costureira
>
> “Bainha torta” é uma palavra. O vestido de dona Rosa com a bainha torta é um caso. A costureira anota os dois: o caso, para consertar o vestido, e a palavra, para perceber que nesta semana saíram seis bainhas tortas da mesma máquina.

```animacao
defeitos-da-costureira
```

## CVE e CWE

| | CVE | CWE |
| --- | --- | --- |
| Diz | **onde** está a falha | **que tipo** de erro é |
| Exemplo | falha no programa X, versão 2.3 | “consulta SQL montada com texto de fora” |
| Quantos | centenas de milhares | menos de mil |
| Você usa para | saber o que atualizar | saber o que ensinar e revisar |

Um CVE costuma apontar para um ou mais CWE. O nível de gravidade e a chance de exploração ficam em outros números, o [CVSS e o EPSS](/conceitos/gestao-de-vulnerabilidades-cve-cvss-e-epss).

## Do geral ao específico

Os códigos formam famílias:

```text
CWE-284  controle de acesso inadequado (muito geral)
├── CWE-862  faltou conferir a permissão
│   └── CWE-639  confiou no número que a pessoa mandou (IDOR)
└── CWE-863  conferiu, e conferiu errado
```

Prefira o **mais específico** que couber. “CWE-284” diz pouco a quem vai corrigir. “CWE-639” já aponta a linha.

## Os 25 mais perigosos de 2026

Todo ano sai uma lista calculada a partir de CVEs reais. A de 2026 analisou 81.550 registros e, pela primeira vez, incluiu na conta sinais de que a falha foi **explorada**. Os quinze primeiros:

| Lugar | Código | Em português |
| --- | --- | --- |
| 1 | CWE-79 | XSS: página montada sem escapar |
| 2 | CWE-78 | injeção de comando do sistema |
| 3 | CWE-89 | injeção de SQL |
| 4 | CWE-306 | função crítica sem pedir login |
| 5 | CWE-284 | controle de acesso inadequado |
| 6 | CWE-94 | código gerado a partir de dado de fora |
| 7 | CWE-22 | *path traversal*: sair da pasta permitida |
| 8 | CWE-502 | desserialização de dado não confiável |
| 9 | CWE-416 | uso de memória já liberada |
| 10 | CWE-862 | faltou conferir a permissão |
| 11 | CWE-20 | validação de entrada inadequada |
| 12 | CWE-787 | escrita fora do espaço reservado |
| 13 | CWE-918 | SSRF: o servidor busca onde não devia |
| 14 | CWE-287 | autenticação inadequada |
| 15 | CWE-434 | upload de arquivo perigoso |

Repare quantos cabem em duas frases: **misturou dado com comando** e **não conferiu se podia**.

## Contar os seus

O valor real aparece quando você classifica os **próprios** achados. Este arquivo junta seis meses de revisões, testes e chamados da escola:

```text achados.csv
sistema,cwe,origem
portal,CWE-862,revisão
portal,CWE-639,teste
portal,CWE-79,escâner
cantina,CWE-862,chamado
cantina,CWE-798,escâner
portal,CWE-862,revisão
biblioteca,CWE-79,escâner
portal,CWE-639,revisão
cantina,CWE-22,teste
```

```py conta.py
import csv
from collections import Counter

FAMILIA = {
    "CWE-862": "não conferiu a permissão", "CWE-639": "não conferiu a permissão",
    "CWE-79": "misturou dado com comando", "CWE-22": "misturou dado com comando",
    "CWE-798": "segredo no código",
}
linhas = list(csv.DictReader(open("achados.csv")))
total = len(linhas)
for nome, n in Counter(FAMILIA[l["cwe"]] for l in linhas).most_common():
    print(f"{nome:<28} {n}  {'#' * n}  {n / total:.0%}")

vistos = {l["cwe"] for l in linhas if l["origem"] == "escâner"}
fora = sorted({l["cwe"] for l in linhas} - vistos)
print("o escâner nunca apontou:", ", ".join(fora))
```

O resultado:

```text saída
não conferiu a permissão     5  #####  56%
misturou dado com comando    3  ###  33%
segredo no código            1  #  11%
o escâner nunca apontou: CWE-22, CWE-639, CWE-862
```

Duas decisões saem daí. Mais da metade é a **mesma causa**. Então, em vez de corrigir tela por tela, o time cria um ponto único que confere permissão. E a ferramenta não enxerga justamente essa causa, o que reserva a revisão humana para ela.

## Onde os códigos aparecem

- no relatório do [SAST](/conceitos/sast-sem-afogar-o-time) e do teste de invasão;
- na página de cada CVE, no banco do NVD;
- no Top 10 da OWASP, que lista os CWE de cada categoria;
- em contratos que pedem “sem falhas do CWE Top 25”.

- [ ] Todo achado registrado com um CWE.
- [ ] O mais específico, sem exagerar na busca.
- [ ] Contagem a cada três meses.
- [ ] A causa mais comum vira um conserto de raiz ou um treino.

> [!nao] Traduções minhas
>
> O catálogo é em inglês. As frases da tabela resumem a ideia, e os achados da escola são inventados.

> [!atencao] Leia uma página inteira
>
> Abra a do CWE-862. Tem explicação, exemplos de código, consequência e correção. É um dos melhores materiais gratuitos de revisão, e quase ninguém passa do título.

## Fontes

- [CWE Top 25 de 2026](https://cwe.mitre.org/top25/archive/2026/2026_cwe_top25.html)
- [CWE-862: falta de autorização](https://cwe.mitre.org/data/definitions/862.html)
- [NVD: banco nacional de vulnerabilidades](https://nvd.nist.gov/)
