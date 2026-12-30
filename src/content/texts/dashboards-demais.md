> [!definicao]
>
> **Dashboards demais** é o que acontece quando criar é fácil e apagar não é tarefa de ninguém: cópias, testes e páginas de quem já saiu da empresa. O problema não é o disco. É que, na hora do aperto, **ninguém sabe qual está certo**.

> [!analogia] A gaveta de cabos
>
> Toda casa tem uma. Cabo de câmera de 2009, três carregadores iguais, um que ninguém reconhece. Você precisa **do** cabo, e ele está ali, no meio. O tempo não se gasta usando: gasta-se **procurando**.

```animacao
gaveta-de-cabos
```

## Como se chega a quatrocentos

- “Vou copiar este e mudar uma coisa.”
- Um para cada servidor, em vez de uma [variável](/conceitos/variaveis-em-dashboards).
- Um para cada incidente, nunca mais aberto.
- Importados da internet “para ver como é”.
- Apagar dá medo: “e se alguém usa?”.

## Três níveis

| Nível | Pergunta | Quantos |
| --- | --- | --- |
| **Visão geral** | algo está errado? | **um** por produto |
| **Serviço** | este serviço está bem? | um **modelo** para todos |
| **Detalhe** | por que o banco está lento? | poucos, por tecnologia |

O segundo nível é onde se economiza. Com variável, quarenta serviços usam **a mesma página**. Quem aprende uma sabe ler todas.

O caminho entre os níveis é por [links](/conceitos/links-entre-dashboards), e não pela busca.

## Achar os quebrados

Uma métrica foi renomeada, e o painel ficou vazio. Ninguém reclamou, o que também diz algo. Este script pergunta ao Grafana quais métricas cada página usa e ao Prometheus quais existem:

```py faxina.py
import base64, json, os, re, urllib.request

GRAFANA, PROM = "http://localhost:3000", "http://localhost:9090"
LOGIN = base64.b64encode(os.environ["GRAFANA_LOGIN"].encode()).decode()

def pega(url, **cabecalhos):
    return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=cabecalhos)))

def grafana(caminho):
    return pega(GRAFANA + caminho, Authorization="Basic " + LOGIN)

existem = set(pega(PROM + "/api/v1/label/__name__/values")["data"])
vistos = {}

for item in grafana("/api/search?type=dash-db&limit=5000"):
    pagina = grafana("/api/dashboards/uid/" + item["uid"])["dashboard"]
    consultas = [a["expr"] for p in pagina.get("panels", [])
                 for a in p.get("targets", []) if a.get("expr")]
    metricas = set(re.findall(r"\b[a-z][a-z0-9]*(?:_[a-z0-9]+)+\b", " ".join(consultas)))
    metricas -= {"histogram_quantile", "label_replace", "predict_linear"}
    faltam = sorted(metricas - existem)

    avisos = []
    if faltam:
        avisos.append("métrica que não existe: " + ", ".join(faltam))
    if not any(t.startswith("dono:") for t in pagina.get("tags", [])):
        avisos.append("sem dono")
    if (igual := vistos.setdefault(tuple(consultas), item["title"])) != item["title"]:
        avisos.append(f"igual a “{igual}”")
    print(f'{item["title"]:<18}{"; ".join(avisos) or "ok"}')
```

O resultado:

```text saída
Forno             métrica que não existe: forno_temperatura_celsius
Pedidos           ok
Pedidos (cópia)   sem dono; igual a “Pedidos”
Teste do Beto     métrica que não existe: fila_tamanho, pedidos_recebidos_total; sem dono
```

É simples e não entende tudo de PromQL. Mesmo assim, na primeira vez costuma apontar um terço das páginas. Use um token só de leitura.

## A faxina, sem briga

1. **Peça um dono.** Uma etiqueta `dono:pedidos` em cada página, com prazo de duas semanas.
2. **Mova** as sem dono para uma pasta `Arquivo`. Não apague.
3. **Espere três meses.** Quem precisar vai reclamar, e aí aparece o dono.
4. **Apague**, com uma cópia do JSON no Git.

O passo 3 tira o medo. Quase nunca alguém pede de volta.

## Para não voltar

- [ ] Uma pasta **Rascunhos**, limpa todo mês, para experimentar à vontade
- [ ] As pastas oficiais só mudam por **arquivo**, com revisão
- [ ] Dashboard sem **dono** não entra na pasta oficial
- [ ] Para olhar uma vez, use o **Explore**, sem salvar
- [ ] Depois de um incidente, melhore uma página que **já existe**

> [!nao] Medir a equipe pelo número de dashboards
>
> “Fizemos 60 painéis” não é resultado. Pergunte quantas vezes alguém **decidiu** algo olhando para eles.

> [!atencao] A página inicial
>
> Escolha a visão geral como *home dashboard* da equipe, nas preferências. Quem entra já cai no lugar certo.
