> [!definicao]
>
> A **arquitetura medalhão** divide o [data lake](/conceitos/o-que-e-um-data-lake-no-lake-formation) em três camadas. **Bronze** é o dado como chegou. **Prata** é o mesmo dado, limpo e conferido. **Ouro** é a tabela pronta para o painel. Cada camada é feita só a partir da anterior, e por isso dá para refazer qualquer uma.

> [!analogia] A goiabada, do cesto ao pote
>
> As goiabas chegam no cesto, com folha e bicho: **bronze**. Lavadas, descascadas e sem as estragadas: **prata**. No pote, com rótulo e peso: **ouro**. Se o doce queimou, volta-se às goiabas lavadas. Se a faca estava suja, volta-se ao **cesto**. Quem joga o cesto fora não tem para onde voltar.

```animacao
goiabada-do-cesto-ao-pote-aws
```

## O que entra em cada camada

| | Bronze | Prata | Ouro |
|---|---|---|---|
| Conteúdo | igual à origem | limpo, um formato só | somado por assunto |
| Formato | JSON, CSV, o que vier | Parquet ou Iceberg | Parquet ou Iceberg |
| Quem lê | só as tarefas | analistas e ciência de dados | painéis e diretoria |
| Pode corrigir? | nunca | refaz a partir do bronze | refaz a partir da prata |
| Validade | conforme a lei e o custo | anos | o que o painel usa |

## De ponta a ponta

Cinco linhas chegaram, na pasta `bronze/vendas/dt=2026-12-01/`. Uma veio repetida, uma sem valor, e duas com a data de outro jeito:

```json lote-01.jsonl
{"pedido": 812, "loja": "Moema", "valor": "49,90", "quando": "2026-12-01T09:12:00"}
{"pedido": 813, "loja": " moema", "valor": "69.90", "quando": "01/12/2026 10:40"}
{"pedido": 813, "loja": " moema", "valor": "69.90", "quando": "01/12/2026 10:40"}
{"pedido": 814, "loja": "Santana", "valor": "N/D", "quando": "2026-12-01T11:05:00"}
{"pedido": 815, "loja": "Santana", "valor": "25.00", "quando": "2026-12-01T15:30:00"}
```

```py camadas.py
import json, pathlib, sys
from collections import defaultdict
from datetime import datetime
from decimal import Decimal, InvalidOperation

dia = sys.argv[1]

def data(t):
    for forma in ("%Y-%m-%dT%H:%M:%S", "%d/%m/%Y %H:%M"):
        try: return datetime.strptime(t, forma)
        except ValueError: pass
    raise ValueError(f"data desconhecida: {t}")

def limpar(v):
    try: valor = Decimal(v["valor"].replace(",", "."))
    except InvalidOperation: raise ValueError(f"valor inválido: {v['valor']}")
    return {"pedido": v["pedido"], "loja": v["loja"].strip().title(),
            "valor": str(valor), "quando": data(v["quando"]).isoformat()}

prata, ruins, lidas = {}, [], 0
for arq in sorted(pathlib.Path(f"bronze/vendas/dt={dia}").glob("*.jsonl")):
    for linha in arq.read_text().splitlines():
        lidas += 1
        try:
            v = limpar(json.loads(linha)); prata[v["pedido"]] = v      # repetido substitui
        except ValueError as erro:
            ruins.append({"motivo": str(erro), "arquivo": arq.name, "linha": linha})

def gravar(caminho, linhas):
    p = pathlib.Path(caminho); p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text("".join(json.dumps(l, ensure_ascii=False) + "\n" for l in linhas))

ouro = defaultdict(lambda: [0, Decimal(0)])
for v in prata.values():
    ouro[v["loja"]][0] += 1; ouro[v["loja"]][1] += Decimal(v["valor"])

gravar(f"prata/vendas/dt={dia}/vendas.jsonl", prata.values())
gravar(f"quarentena/vendas/dt={dia}/ruins.jsonl", ruins)
gravar(f"ouro/vendas_por_loja/dt={dia}/total.jsonl",
       [{"loja": l, "pedidos": n, "total": str(t)} for l, (n, t) in sorted(ouro.items())])
print(f"lidas {lidas}, prata {len(prata)}, quarentena {len(ruins)}, repetidas {lidas - len(prata) - len(ruins)}")
```

O resultado:

```text saída
lidas 5, prata 3, quarentena 1, repetidas 1
```

A última linha é um **recibo**: lidas precisa ser igual à soma das outras três. Se não fechar, alguma coisa sumiu no caminho.

```text Ouro e quarentena
{"loja": "Moema", "pedidos": 2, "total": "119.80"}
{"loja": "Santana", "pedidos": 1, "total": "25.00"}

{"motivo": "valor inválido: N/D", "arquivo": "lote-01.jsonl", "linha": "{\"pedido\": 814, \"loja\": \"Santana\
```

O pedido 814 não foi apagado nem virou zero: está **à vista**, com o motivo. Alguém corrige na origem e a tarefa roda de novo. Como ela sobrescreve o dia, rodar duas vezes não dobra nada.

Aqui os arquivos são JSON para você poder ler. Em produção, prata e ouro seriam Parquet ou [Iceberg](/conceitos/tabelas-iceberg-no-athena), escritos por um [job do Glue](/conceitos/jobs-de-etl-no-glue).

## No S3

```bash
for camada in bronze prata ouro quarentena; do
  aws s3 sync $camada s3://quitanda-lago/$camada --only-show-errors
done
aws s3 ls s3://quitanda-lago --recursive | awk '{print $4}'
```

```text saída
bronze/vendas/dt=2026-12-01/lote-01.jsonl
ouro/vendas_por_loja/dt=2026-12-01/total.jsonl
prata/vendas/dt=2026-12-01/vendas.jsonl
quarentena/vendas/dt=2026-12-01/ruins.jsonl
```

(Saída do [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).) Um bucket com quatro pastas serve para começar. Em empresa maior, um bucket **por camada**: a permissão fica mais clara, e a validade também.

## Permissões e validade

- **Bronze** tem dado pessoal cru. Só as tarefas leem. Nenhum analista.
- **Prata** esconde CPF e telefone de quem não precisa, com [permissão por coluna](/conceitos/permissoes-por-tabela-e-coluna-no-lake-formation).
- **Ouro** quase sempre é soma, sem pessoa nenhuma. É a que se abre para muitos.

"Nunca corrigir o bronze" tem uma exceção: o pedido de exclusão da [LGPD](/conceitos/lgpd). Guarde o bronze por prazo curto, ou separe o dado pessoal em outro lugar, para poder apagar.

## Quantas camadas?

Três é costume, não lei. Uma planilha que alimenta um gráfico precisa de duas. Empresa grande às vezes tem uma quarta. A pergunta útil é: se isto estragar, **de onde eu refaço?** Enquanto houver resposta, há camadas suficientes.

> [!atencao] O ouro que vem de lugar nenhum
>
> Na pressa, alguém cria uma tabela de ouro lendo direto do bronze, com a própria limpeza. Meses depois há dois "total de vendas", cada um com um número, e a reunião vira discussão sobre qual vale. Ouro lê **só** da prata. Regra de limpeza mora num lugar.
