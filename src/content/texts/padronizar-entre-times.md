> [!definicao]
>
> **Padronizar** a observabilidade é combinar o **mínimo** que todo serviço expõe: as mesmas métricas básicas, os mesmos labels, o mesmo formato de log. Com isso, um dashboard, um alerta e um conhecimento valem para todos.

> [!analogia] A tomada e os pratos
>
> Ninguém obriga duas famílias a cozinharem igual. Mas a **tomada** é a mesma em todas as casas, e por isso qualquer liquidificador funciona. O padrão fica no **encaixe**. O que se faz com a energia é de cada um.

```animacao
tomada-e-pratos
```

## O custo de não ter

É madrugada, e o problema está em um serviço que não é seu. A demora se chama `latency_ms` ali, `duration_seconds` aqui e `tempo` no outro. O plantão gasta os primeiros vinte minutos **aprendendo os nomes**.

## O contrato

Uma página. Se passar disso, ninguém segue:

| Todo serviço | Como |
| --- | --- |
| conta pedidos | `http_requests_total`, com `rota`, `metodo`, `status` |
| mede demora | `http_request_duration_seconds`, histograma, com `rota` |
| diz a versão | uma métrica `_info` com o label `versao` |
| tem limite de séries | menos de 500 |
| escreve log em JSON | com `nivel`, `rota`, `trace_id` |
| tem um **dono** | equipe e canal, no repositório |

Note o que **não** está ali: linguagem, biblioteca, dashboards próprios, métricas do negócio. Nisso, cada equipe escolhe.

## Um conferente

Regra que depende de memória não dura. Este programa lê a página de métricas e responde sim ou não:

```py contrato.py
import re, sys, urllib.request

texto = urllib.request.urlopen(sys.argv[1]).read().decode()
tipos = dict(re.findall(r"^# TYPE (\S+) (\S+)", texto, re.M))
linhas = [l for l in texto.splitlines() if l and not l.startswith("#")]

def labels(metrica):
    achados = set()
    for l in linhas:
        if re.match(metrica + r"(_bucket)?\{", l):
            achados |= set(re.findall(r'(\w+)="', l)) - {"le"}
    return achados

regras = [
    ("conta pedidos", {"rota", "metodo", "status"} <= labels("http_requests_total")),
    ("mede demora em histograma",
     tipos.get("http_request_duration_seconds") == "histogram"),
    ("demora separada por rota", "rota" in labels("http_request_duration_seconds")),
    ("diz a versão", any(n.endswith("_info") and "versao" in labels(n) for n in tipos)),
    ("rotas sem números soltos", not re.search(r'rota="[^"]*/\d+', texto)),
    ("menos de 500 séries", len(linhas) < 500),
]
for nome, ok in regras:
    print("ok   " if ok else "FALTA", nome)
sys.exit(not all(ok for _, ok in regras))
```

Rodando contra a API da pizzaria:

```text saída
ok    conta pedidos
ok    mede demora em histograma
ok    demora separada por rota
FALTA diz a versão
ok    rotas sem números soltos
ok    menos de 500 séries
```

Faltou publicar a versão. A mensagem diz **o que** falta, e o Beto resolve em cinco minutos, sem reunião. Na esteira, o teste sobe o serviço, faz dois pedidos e roda isto.

Comece em modo de **aviso**. Vire obrigatório quando a maioria já passar.

## O caminho fácil

Ninguém lê um documento de 30 páginas. As pessoas copiam **o que já funciona**. Então entregue:

- Uma **biblioteca** interna: duas linhas de código, e as métricas do contrato aparecem.
- Um **modelo** de projeto que já nasce com ela, com o log certo e com o alerta básico.
- Um **dashboard por serviço**, com uma variável. Quem segue o contrato ganha a página de graça.
- **Alertas** prontos que valem para qualquer serviço do contrato.

Esse último é o melhor argumento. Uma regra só, para a empresa inteira:

```yaml
- alert: ServicoComErros
  expr: |
    sum by (service) (rate(http_requests_total{status=~"5.."}[5m]))
      / sum by (service) (rate(http_requests_total[5m])) > 0.05
  for: 10m
```

Um serviço novo entra no ar **já vigiado**, sem ninguém ter escrito nada.

## Quem decide

Uma equipe pequena cuida do padrão, mas não o inventa sozinha. Duas ou três equipes usam antes, reclamam, e só então vale para todos.

Mudança no contrato se anuncia com antecedência, com os dois jeitos aceitos por um tempo. Exceções existem: um programa em lote não tem rotas. Escreva o motivo ao lado e siga.

## Por onde começar

- [ ] Escolha **uma** métrica, a de pedidos
- [ ] Combine **três** labels
- [ ] Ajude pessoalmente as duas equipes mais interessadas
- [ ] Mostre às outras o dashboard que elas ganhariam
- [ ] Só depois escreva a página do contrato

> [!nao] Padronizar tudo de uma vez
>
> Um projeto de seis meses para mudar 80 serviços morre no terceiro. Comece pelos **novos** e pelos que dão mais problema.

> [!atencao] Conte a adesão
>
> “62 de 80 serviços seguem o contrato” é um número simples, sobe com o tempo e mostra onde ajudar.
