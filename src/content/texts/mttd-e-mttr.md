> [!definicao]
>
> **MTTD** (*mean time to detect*) é o tempo médio entre o **começo** do incidente e alguém **perceber**. **MTTR** (*mean time to respond*) é o tempo médio entre perceber e **resolver**, ou conter, conforme o combinado. São duas perguntas: enxergamos rápido? Agimos rápido?

> [!analogia] O vazamento embaixo da pia
>
> A água pingou por **três semanas** atrás do armário. Quando viram, o encanador chegou em **uma hora**. Rápido, não? O armário já estava podre. Contratar um encanador mais veloz não salvaria a madeira. Um paninho no chão, olhado toda noite, sim.

```animacao
pingo-atras-do-armario
```

## Os marcos

Todo incidente tem quatro horas que interessam. Elas saem da [linha do tempo](/conceitos/linha-do-tempo-do-ataque):

**Do começo ao fim**

```fluxo
Começou: a primeira ação do invasor
Percebemos: alguém soube
Contivemos: parou de piorar
Resolvemos: normal de novo
```

- **Detectar**: de *começou* até *percebemos*. O tempo em que o invasor anda livre chama-se também *dwell time*.
- **Conter**: de *percebemos* até *contivemos*.
- **Resolver**: de *percebemos* até *resolvemos*.

O “R” de MTTR muda de sentido entre empresas: responder, reparar, recuperar, resolver. Escreva **qual** é o seu ao lado do número. Prefiro medir **conter**, porque é o que para o estrago.

## Um ano de incidentes

```text incidentes.csv
id,tipo,comecou,percebeu,conteve,quem
01,phishing,2026-02-03T09:10,2026-02-03T09:35,2026-02-03T10:05,pessoa
02,phishing,2026-03-11T14:02,2026-03-11T14:20,2026-03-11T14:50,pessoa
03,malware,2026-04-07T11:30,2026-04-07T11:32,2026-04-07T12:10,alerta
04,conta,2026-05-19T02:15,2026-05-19T08:40,2026-05-19T09:10,pessoa
05,phishing,2026-06-22T10:00,2026-06-22T10:12,2026-06-22T10:40,pessoa
06,servidor,2026-07-02T03:00,2026-08-13T10:00,2026-08-13T16:30,terceiro
07,malware,2026-09-15T16:45,2026-09-15T16:46,2026-09-15T17:05,alerta
08,conta,2026-10-08T23:50,2026-10-09T07:30,2026-10-09T08:00,alerta
09,phishing,2026-11-17T08:30,2026-11-17T08:41,2026-11-17T09:00,pessoa
10,conta,2026-12-28T03:12,2026-12-28T08:45,2026-12-28T08:52,pessoa
```

```py medidas.py
import csv
from collections import defaultdict
from datetime import datetime
from statistics import mean, median

def horas(a, b):
    return (datetime.fromisoformat(b) - datetime.fromisoformat(a)).total_seconds() / 3600

def bonito(h):
    return f"{h * 60:.0f} min" if h < 1 else f"{h:.1f} h" if h < 48 else f"{h / 24:.0f} dias"

casos = list(csv.DictReader(open("incidentes.csv")))
for nome, a, b in [("detectar", "comecou", "percebeu"), ("conter", "percebeu", "conteve")]:
    v = [horas(c[a], c[b]) for c in casos]
    print(f"{nome:<9} média {bonito(mean(v)):<9} mediana {bonito(median(v)):<8} pior {bonito(max(v))}")

print()
for campo in ("quem", "tipo"):
    grupos = defaultdict(list)
    for c in casos:
        grupos[c[campo]].append(horas(c["comecou"], c["percebeu"]))
    for nome, v in sorted(grupos.items(), key=lambda g: median(g[1])):
        print(f"{campo}: {nome:<10} {len(v)} casos   detectar, mediana: {bonito(median(v))}")
    print()
```

O resultado:

```text saída
detectar  média 4 dias    mediana 22 min   pior 42 dias
conter    média 1.0 h     mediana 30 min   pior 6.5 h

quem: alerta     3 casos   detectar, mediana: 2 min
quem: pessoa     6 casos   detectar, mediana: 22 min
quem: terceiro   1 casos   detectar, mediana: 42 dias

tipo: malware    2 casos   detectar, mediana: 2 min
tipo: phishing   4 casos   detectar, mediana: 15 min
tipo: conta      3 casos   detectar, mediana: 6.4 h
tipo: servidor   1 casos   detectar, mediana: 42 dias
```

## Ler sem se enganar

**A média mentiu.** Um único caso, o do servidor, levou 42 dias para ser visto e puxou a média para quatro dias. O caso típico leva menos de meia hora. Mostre a **mediana** e o **pior**, sempre juntos.

**O pior é o que ensina.** Foi um terceiro que avisou. Ninguém na escola teria visto.

**Pessoas ganham.** Seis dos dez casos foram percebidos por alguém, e não por alerta. Treinar e **ouvir** a secretaria rendeu mais que as ferramentas.

**De madrugada, ninguém vê.** Contas invadidas à noite esperam o expediente. Não é preciso contratar um plantão noturno. Talvez baste **bloquear sozinho** a entrada de outro país entre 22h e 6h.

## Dez casos são poucos

Com dez incidentes, um a mais muda tudo. Não comemore “melhoramos 12% no trimestre”. Olhe a direção ao longo de um ano, e a história de cada caso.

## O que não medir sozinho

| Meta | O que acontece |
| --- | --- |
| “fechar em 30 minutos” | fecham sem investigar |
| “menos incidentes” | param de registrar |
| “zero falso alarme” | desligam os alertas que incomodam |

Compare com outra medida que puxe para o lado contrário: tempo de fechar **e** casos reabertos.

## O começo é uma descoberta

A hora em que começou só se conhece no **fim** da investigação. No primeiro dia, parece que foi hoje. Volte e corrija o registro. Se todos os seus incidentes “começaram” na hora em que foram vistos, a investigação está parando cedo.

## Para a direção

Três linhas, por trimestre:

> Vimos 3 incidentes. Um e-mail falso foi percebido em 11 minutos. Duas contas invadidas de madrugada ficaram de 5 a 8 horas sem ninguém ver, e por isso pedimos o bloqueio automático noturno.

O número serve à última parte da frase.

> [!nao] Comparar com o relatório da internet
>
> Os relatórios anuais citam “dias até detectar” de empresas e casos muito diferentes dos seus. Servem para conversa. Compare-se com **você** no ano passado.

> [!atencao] Meça também o ensaio
>
> Em um [exercício](/conceitos/exercicios-de-mesa) sem aviso, anote a hora em que começou, em que alguém percebeu e em que alguém agiu. São dados bons, e ninguém se feriu.
