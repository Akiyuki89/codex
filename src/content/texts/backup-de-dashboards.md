> [!definicao]
>
> **Backup** é uma cópia guardada em **outro lugar**, que você sabe trazer de volta. No Grafana, o que se perde não são métricas, e sim **horas de trabalho**: dashboards, regras de alerta, pastas e contatos.

> [!analogia] O caderno de receitas da avó
>
> Todo mundo na família sabe onde ele fica. Existe **um**. No dia do vazamento na cozinha, alguém lembra que devia ter tirado foto das páginas. E, entre os que tiraram, um descobre que as fotos saíram **tremidas**.

```animacao
caderno-de-receitas
```

## Três caminhos

| Caminho | Leva | Quando |
| --- | --- | --- |
| **Git** e provisionamento | o que está nos arquivos | o melhor; nada a fazer além disso |
| **Banco** do Grafana | tudo, inclusive usuários e senhas cifradas | cópia fiel, na mesma versão |
| **API** | dashboards e alertas, em JSON legível | quando se edita pela tela |

O segundo e o terceiro se completam.

## Copiar o banco

Com SQLite, não copie o arquivo com o Grafana gravando. Peça a cópia ao próprio SQLite:

```bash
sqlite3 /var/lib/grafana/grafana.db ".backup '/backup/grafana-2026-12-18.db'"
```

Com PostgreSQL, é o `pg_dump` de sempre. Nos dois casos, a [`secret_key`](/conceitos/segredos-nos-data-sources) tem de estar guardada **à parte**. Sem ela, as senhas das fontes não abrem.

## Copiar pela API

```py copia.py
import json, os, pathlib, urllib.request

BASE = os.environ["GRAFANA_URL"]
DESTINO = pathlib.Path("backup")

def ler(caminho):
    pedido = urllib.request.Request(
        BASE + caminho, headers={"Authorization": f"Bearer {os.environ['GRAFANA_TOKEN']}"}
    )
    with urllib.request.urlopen(pedido, timeout=30) as resposta:
        return json.load(resposta)

for item in ler("/api/search?type=dash-db&limit=5000"):
    dados = ler(f"/api/dashboards/uid/{item['uid']}")
    painel = dados["dashboard"]
    painel.pop("id", None)
    painel.pop("version", None)
    pasta = DESTINO / (dados["meta"].get("folderUid") or "geral")
    pasta.mkdir(parents=True, exist_ok=True)
    texto = json.dumps(painel, indent=2, ensure_ascii=False, sort_keys=True)
    (pasta / f"{item['uid']}.json").write_text(texto)
    print(f"{pasta.name}/{item['uid']}.json")

(DESTINO / "pastas.json").write_text(json.dumps(ler("/api/folders?limit=1000"), indent=2))
(DESTINO / "alertas.json").write_text(
    json.dumps(ler("/api/v1/provisioning/alert-rules/export?format=json"), indent=2)
)
```

O `id` e a `version` saem porque são números **daquela** instalação. O `uid` fica, porque é ele que mantém os links funcionando. E `sort_keys` deixa a diferença entre dois dias legível no Git.

O token é de uma [conta de serviço](/conceitos/contas-de-servico-no-grafana), só para isto.

## Trazer de volta

```py volta.py
import json, os, pathlib, urllib.error, urllib.request

BASE = os.environ["GRAFANA_URL"]
ORIGEM = pathlib.Path("backup")

def enviar(caminho, corpo):
    pedido = urllib.request.Request(
        BASE + caminho,
        json.dumps(corpo).encode(),
        {"Content-Type": "application/json",
         "Authorization": f"Bearer {os.environ['GRAFANA_TOKEN']}"},
    )
    try:
        with urllib.request.urlopen(pedido, timeout=30) as resposta:
            return resposta.status
    except urllib.error.HTTPError as erro:
        return erro.code

for pasta in json.loads((ORIGEM / "pastas.json").read_text()):
    print("pasta", pasta["title"], enviar("/api/folders", {"uid": pasta["uid"], "title": pasta["title"]}))

for arquivo in sorted(ORIGEM.glob("*/*.json")):
    pasta = "" if arquivo.parent.name == "geral" else arquivo.parent.name
    corpo = {"dashboard": json.loads(arquivo.read_text()), "folderUid": pasta,
             "overwrite": True, "message": "restaurado do backup"}
    print(arquivo.name, enviar("/api/dashboards/db", corpo))
```

## O ensaio

Quatro dashboards em um Grafana de teste. A cópia:

```text saída
cozinha/fila.json
cozinha/fornos.json
geral/geral-casa.json
vendas/pedidos.json
```

Então apaguei a instalação **inteira**, subi outra vazia e rodei a volta:

```text saída
pasta Cozinha 200
pasta Vendas 200
fila.json 200
fornos.json 200
geral-casa.json 200
pedidos.json 200
```

E comparei o conteúdo de cada um, antes e depois:

```text saída
antes:   4 dashboards
vazio:   0 dashboards
depois:  4 dashboards
conteúdo igual, um por um
```

É essa última linha que transforma arquivos em **backup**.

## O que fica de fora

- **Senhas das fontes.** A API não as devolve. Provisione as fontes por arquivo, com segredos no cofre.
- **Usuários e times.** Com [login único](/conceitos/login-unico-no-grafana), eles se refazem sozinhos.
- **Permissões** das pastas. Anote ou use Terraform.
- **Histórico de versões.** Só no backup do banco.

O `alertas.json` está no formato de provisionamento: para voltar, ponha-o na pasta `provisioning/alerting`.

## Todo dia

```bash
#!/usr/bin/env bash
set -euo pipefail
cd /opt/backup-grafana
python3 copia.py
git add backup
git diff --cached --quiet || git commit -q -m "backup $(date +%F)"
git push -q
```

Sem mudança, sem commit. De brinde, o Git conta o que mudou em cada dia.

- [ ] Cópia **fora** da máquina do Grafana
- [ ] Repositório privado
- [ ] Aviso se o backup **não** rodou, com um [batimento](/conceitos/observar-o-prometheus)
- [ ] Restauração ensaiada a cada três meses
- [ ] Cópia extra antes de **toda** atualização

> [!nao] Exportar pela tela
>
> O botão de exportar serve para levar **um** dashboard. Ninguém clica quarenta vezes toda semana, e o que não é automático deixa de ser feito.

> [!atencao] E as métricas?
>
> O backup do Prometheus é outro assunto: um *snapshot* pela API de administração, ou o envio para [longo prazo](/conceitos/metricas-de-longo-prazo-no-s3). Muitas equipes aceitam perder 15 dias de métricas, e nenhuma quer refazer os dashboards.
