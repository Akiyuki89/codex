> [!definicao]
>
> **Medir a detecção** é registrar, para cada passo do exercício, até onde a defesa chegou e em quanto tempo. O resultado é uma escada, e não um sim ou não.

> [!analogia] O alarme de incêndio do colégio
>
> A fumaça subiu. O sensor piscou no corredor vazio. Depois a sirene tocou, mas na sala trancada do porão. Só no fim o som chegou a alguém que pegou o extintor. Em qual desses momentos o colégio “detectou” o fogo?

```animacao
sirene-no-porao
```

## Os cinco degraus

| Degrau | Nome | Quer dizer |
| --- | --- | --- |
| 0 | **nada** | não há rastro em lugar nenhum |
| 1 | **registro** | está no log, se alguém for procurar |
| 2 | **aviso vago** | algo tocou, sem dizer o que é |
| 3 | **aviso claro** | tocou, dizendo o que, onde e quem |
| 4 | **barrado** | não chegou a acontecer, e avisou |

A confusão clássica é contar o degrau 1 como sucesso. O registro existe, e o ataque passou. Do outro lado, o 4 sem aviso engana de outro jeito: a porta segurou, e ninguém sabe que estão empurrando.

## A conta

Aqui estão dois exercícios com os mesmos seis passos, em outubro e em janeiro:

```text notas.csv
mes,passo,tecnica,degrau,executado,avisado
out,1,T1078 entrada com senha roubada,1,14:10,
out,2,T1136 conta nova,0,14:40,
out,3,T1053 tarefa agendada,1,15:10,
out,4,T1087 listar contas,0,15:40,
out,5,T1560 juntar arquivos,2,16:05,16:31
out,6,T1567 mandar para fora,3,16:30,16:34
jan,1,T1078 entrada com senha roubada,4,14:12,14:12
jan,2,T1136 conta nova,3,14:41,14:42
jan,3,T1053 tarefa agendada,3,15:12,15:13
jan,4,T1087 listar contas,1,15:40,
jan,5,T1560 juntar arquivos,2,16:06,16:19
jan,6,T1567 mandar para fora,1,16:30,
```

```py mede.py
import csv
from statistics import median

NOMES = ["nada", "registro", "aviso vago", "aviso claro", "barrado"]
notas = list(csv.DictReader(open("notas.csv")))

def minutos(h):
    return int(h[:2]) * 60 + int(h[3:])

for mes in ("out", "jan"):
    ls = [l for l in notas if l["mes"] == mes]
    avisados = [l for l in ls if l["avisado"]]
    esperas = [minutos(l["avisado"]) - minutos(l["executado"]) for l in avisados]
    com_rastro = sum(int(l["degrau"]) >= 1 for l in ls)
    print(f"{mes}: rastro em {com_rastro} de {len(ls)}, aviso em {len(avisados)} de {len(ls)}, "
          f"espera mediana {median(esperas):.0f} min, pior {max(esperas)} min")

print()
antes = {l["tecnica"]: int(l["degrau"]) for l in notas if l["mes"] == "out"}
for l in notas:
    if l["mes"] == "jan":
        a, d = antes[l["tecnica"]], int(l["degrau"])
        seta = "subiu " if d > a else "CAIU  " if d < a else "igual "
        print(f"{seta} {l['tecnica']:<34} {NOMES[a]:<12} -> {NOMES[d]}")
```

O resultado:

```text saída
out: rastro em 4 de 6, aviso em 2 de 6, espera mediana 15 min, pior 26 min
jan: rastro em 6 de 6, aviso em 4 de 6, espera mediana 1 min, pior 13 min

subiu  T1078 entrada com senha roubada    registro     -> barrado
subiu  T1136 conta nova                   nada         -> aviso claro
subiu  T1053 tarefa agendada              registro     -> aviso claro
subiu  T1087 listar contas                nada         -> registro
igual  T1560 juntar arquivos              aviso vago   -> aviso vago
CAIU   T1567 mandar para fora             aviso claro  -> registro
```

Veja quantas histórias diferentes cabem nos mesmos dados:

- *“temos rastro de 100%”*, em janeiro, é **verdade**;
- *“somos avisados em 4 de 6”* também é verdade;
- a linha que merece a reunião é a do **CAIU**.

O envio de dados para fora era avisado em outubro e deixou de ser. Alguém trocou o proxy em dezembro e a regra ficou olhando para o lugar antigo. Um número só, a média, teria subido e escondido isso.

## Do degrau à tarefa

O degrau já sugere o conserto:

| Parou em | Faltou | Quem resolve |
| --- | --- | --- |
| nada | ligar ou coletar o log | servidores |
| registro | escrever a regra | detecção |
| aviso vago | enriquecer: quem, onde, o que fazer | detecção |
| aviso claro, demorado | entrega do alerta, plantão | operação |
| barrado sem aviso | mandar o aviso junto | servidores |

## O que o número não diz

- **Um passo não é a técnica inteira.** Existem dezenas de jeitos de criar uma tarefa agendada, e você testou um. Escreva “T1053, tarefa no cron de um usuário”, e não “T1053: coberto”.
- **Exercício tem gente acordada.** O Caio estava olhando para a tela, esperando. Marque também se o aviso teria chegado às 3h da manhã.
- **Meta em cima do degrau estraga o degrau.** Se o bônus depende do 4, os próximos exercícios terão só passos fáceis.
- **Alarme demais também é nota ruim.** Uma regra que pega tudo e toca trinta vezes por dia volta ao degrau 1 em uma semana, porque ninguém lê. Veja [alarme falso](/conceitos/alarme-falso-medir-e-reduzir).

## O relatório de uma página

```text relatorio.txt
EXERCÍCIO DE JANEIRO, em uma frase
Hoje somos avisados em 4 de 6 comportamentos comuns em ataques a escolas (eram 2 em outubro).

O que melhorou   entrada com senha roubada agora é barrada
O que piorou     envio de dados para fora deixou de avisar após a troca do proxy
O que falta      ninguém percebe quando alguém lista as contas do domínio

Pedidos          1. corrigir a regra do proxy ........ Leo, 22/01
                 2. teste mensal automático das regras Caio, 05/02
Próximo          abril, com os mesmos 6 passos e 2 novos
```

Marta lê em um minuto e sabe o que assinar.

- [ ] A escala foi combinada **antes** do exercício.
- [ ] As duas horas foram anotadas em cada passo.
- [ ] O relatório mostra o que caiu, e não só a média.
- [ ] Os passos antigos são repetidos junto com os novos.
- [ ] Cada degrau baixo virou tarefa com dono e data.

> [!nao] As datas e notas são inventadas
>
> A escola é fictícia e os números foram criados para o exemplo. A conta foi executada de verdade.

> [!atencao] Automatize a repetição
>
> Os passos que já chegaram ao degrau 3 podem rodar sozinhos toda semana. Foi assim que o time descobriria a troca do proxy no dia seguinte, e não um mês depois.

## Fontes

- [MITRE ATT&CK](https://attack.mitre.org/)
- [CTID: publicações sobre defesa informada por ameaças](https://ctid.mitre.org/resources/)
