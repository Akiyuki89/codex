> [!definicao]
>
> **CSPM** é a sigla em inglês para gestão da postura de segurança na nuvem. São ferramentas que leem a **configuração** das contas, comparam com boas práticas e avisam o que está errado, todos os dias.

> [!analogia] A vistoria da casa antes do inverno
>
> A vistoriadora anota quarenta coisas. Rejunte falhado, lâmpada queimada, uma telha solta, a calha entupida, uma tomada perto da pia. Sozinha, a tomada não é nada. Mas a telha solta fica **em cima** dela. Ela risca o papel e escreve no alto: *estas duas, hoje*.

```animacao
telha-e-tomada
```

## O que ela olha

- armazenamento e bancos expostos;
- portas abertas para o mundo;
- identidades com poder demais, chaves velhas, falta de MFA;
- registro desligado;
- disco sem cifra, cópia ausente.

Olha a configuração, e não o ataque em curso. É a vistoria, e não o alarme.

## Ferramentas

| Tipo | Exemplos |
| --- | --- |
| do provedor | AWS Security Hub e Config, Defender for Cloud, Security Command Center |
| abertas | Prowler, ScoutSuite, Steampipe |
| comerciais | juntam nuvem, imagens e identidades em um grafo |

As abertas rodam com uma conta de **leitura**. Comece por uma. Dê a ela só o papel de auditoria de segurança, e lembre que o relatório é um mapa das suas fraquezas: guarde fechado.

## Do monte à fila

Os avisos vêm com severidade. O que falta é a **combinação**. Quatro fatos médios no mesmo recurso podem formar uma estrada:

```py fila.py
import json
from collections import defaultdict

CAMINHOS = [({"exposto", "metadados", "poder"}, 20, "da internet aos dados: ver SSRF"), ({"chave", "poder"}, 15, "uma chave velha vale a conta"), ({"dado", "copia"}, 8, "dado pessoal sem volta")]
g = defaultdict(list)
for a in json.load(open("achados.json")):
    if not a.get("excecao"):
        g[a["r"]].append(a)
fila = []
for r, l in g.items():
    p, m = sum(a["sev"] for a in l), ""
    for tags, bonus, texto in CAMINHOS:
        if tags <= {a["tag"] for a in l}:
            p, m = p + bonus, texto
    fila.append((p, r, m or l[0]["a"]))
for p, r, m in sorted(fila, reverse=True):
    print(f"{p:>3}  {r:<16}{m}")
```

O resultado:

```text saída
 26  vm-portal       da internet aos dados: ver SSRF
 20  usuario-antigo  uma chave velha vale a conta
 11  bucket-copias   dado pessoal sem volta
  3  bd-homolog      sem cifra no disco
  2  vm-teste        metadados v1 permitido
```

O `bucket-site`, com a maior severidade de todas, nem aparece: é público **de propósito**, com motivo e prazo. A `vm-portal`, com três avisos médios, foi para o topo. Quem ordena só pela cor consertaria na ordem errada.

## Consertar na origem

Clicar no console resolve por uma tarde. No próximo `apply`, o Terraform devolve o erro. O caminho:

**Um achado, um conserto que fica**

```fluxo
Achar no código de onde veio
Corrigir ali, com revisão
Escrever a regra que recusa o mesmo erro na esteira
Se der para todos, travar na organização
Conferir no relatório do dia seguinte
```

A sequência leva o problema para a **esquerda**: de achado, vira [regra na esteira](/conceitos/analisar-terraform-e-manifestos), e depois vira impossível.

Conserto **automático** serve para poucas coisas, bem certas: religar a trava de acesso público, por exemplo. Fechar porta sozinho, em produção, um dia derruba a matrícula.

## Exceções

- [ ] Motivo, dono e **data de fim**.
- [ ] Mais estreita possível: um recurso, uma regra.
- [ ] Quando vence, o aviso volta.

Silenciar a regra inteira porque “incomoda” é o jeito mais comum de perder a ferramenta.

## Medir

- quantos caminhos completos existem. Meta: zero;
- quantos dias entre aparecer e consertar;
- quantos achados **voltaram**. Sinal de conserto no lugar errado;
- quantas contas a ferramenta **não** lê.

O total de avisos não serve de meta. Ele sobe quando a ferramenta ganha regras novas.

> [!nao] Achados inventados
>
> O Prowler e as ferramentas dos provedores não foram executados. Pesos e combinações são desta escola: ajuste.

> [!atencao] Meia hora por semana
>
> Escolha o primeiro da fila, conserte na origem e pare. Toda semana. Em seis meses, isso vence qualquer mutirão.

## Fontes

- [Prowler](https://docs.prowler.com/)
- [AWS: Security Hub](https://docs.aws.amazon.com/securityhub/latest/userguide/what-is-securityhub-v2.html)
- [CIS Benchmarks para nuvem](https://www.cisecurity.org/benchmark/amazon_web_services)
