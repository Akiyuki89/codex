> [!definicao]
>
> **Provisionamento** (*provisioning*) é deixar a configuração em **arquivos** que o Grafana lê ao iniciar: fontes de dados, dashboards, alertas. Um servidor novo, com os mesmos arquivos, fica **igual** ao antigo sem nenhum clique.

> [!analogia] A casa de bonecas de montar
>
> Se a montagem foi feita de cabeça e a casa cair, ninguém sabe refazer. Com o **manual na caixa**, qualquer pessoa monta outra igual, quantas vezes quiser. E quem quiser mudar uma parede muda **o manual**, não a casa.

```animacao
manual-de-montagem
```

## As pastas

```arvore
/etc/grafana/provisioning/
  datasources/      # de onde vêm os dados
  dashboards/       # onde achar os arquivos dos dashboards
  alerting/         # regras, destinos e políticas
  plugins/          # configuração de aplicativos
```

O caminho muda com a variável `GF_PATHS_PROVISIONING`.

## Fonte de dados

```yaml provisioning/datasources/prometheus.yaml
apiVersion: 1

datasources:
  - name: Prometheus
    uid: prom
    type: prometheus
    url: http://localhost:9090
    isDefault: true
    jsonData:
      timeInterval: 15s
```

O **`uid`** é o que os dashboards guardam. Fixe-o aqui, e eles funcionam em qualquer Grafana.

## Dashboards

São dois passos. Primeiro, um arquivo que diz **onde** estão os dashboards:

```yaml provisioning/dashboards/pizzaria.yaml
apiVersion: 1

providers:
  - name: pizzaria
    folder: Pizzaria
    type: file
    updateIntervalSeconds: 10
    options:
      path: ./dashboards
```

Depois, na pasta indicada, os arquivos **JSON**. Consiga o primeiro pela própria tela: monte o dashboard, clique em **Export** e baixe. O mínimo que funciona:

```json dashboards/pedidos.json
{
  "uid": "pedidos",
  "title": "Pedidos",
  "panels": [
    {
      "type": "stat",
      "title": "Pedidos por segundo",
      "gridPos": { "x": 0, "y": 0, "w": 8, "h": 6 },
      "datasource": { "type": "prometheus", "uid": "prom" },
      "targets": [{ "expr": "sum(rate(http_requests_total[5m]))" }]
    }
  ]
}
```

No Docker, monte as duas pastas como volumes, de preferência só para leitura (`:ro`).

Grafana novo, sem nenhum clique:

```text saída
Pizzaria / Pedidos
```

## Tentar mudar pela tela

O Beto abre, muda o título e clica em salvar. O Grafana recusa:

```json resposta
{
  "message": "Cannot save provisioned dashboard"
}
```

Apagar também não pode:

```json resposta
{
  "message": "provisioned dashboard cannot be deleted"
}
```

Parece chato, e é a **vantagem**. O que está no ar é sempre o que está no arquivo, e o arquivo está no Git, com autor e motivo. Para experimentar, use **Save as copy**.

Existe `allowUiUpdates: true`, que libera salvar pela tela. Mas a mudança fica **só no banco**, e a próxima alteração do arquivo passa por cima dela sem avisar.

## Mudar pelo arquivo

Basta editar o JSON. Em até `updateIntervalSeconds`, sem reiniciar:

```text saída
Pizzaria / Pedidos da pizzaria
```

Isso vale para **dashboards**. Fontes de dados, alertas e plugins só são relidos ao **reiniciar** ou por uma chamada à API de administração.

## Senhas

Nunca no YAML. Use uma variável de ambiente ou um arquivo:

```yaml
secureJsonData:
  password: $SENHA_DO_BANCO
```

```yaml
secureJsonData:
  password: $__file{/run/secrets/senha_do_banco}
```

Se a senha tem um `$`, escreva `$$` no YAML.

## Quando dá errado

Um espaço a menos no YAML da fonte de dados, e o Grafana **não sobe**:

```text saída
Datasource provisioning error: yaml: line 2: did not find expected '-' indicator
```

Por isso, teste a mudança em outro Grafana antes. Um contêiner na esteira que apenas sobe e responde em `/api/health` já pega esse erro.

> [!nao] Apagar o arquivo apaga o dashboard
>
> Tirou o JSON da pasta, a página some, junto com os links que apontavam para ela. Se quiser que ele fique, use `disableDeletion: true`.

> [!atencao] Pastas viram pastas
>
> Com `foldersFromFilesStructure: true`, cada subpasta do disco vira uma pasta no Grafana, e o campo `folder` fica vazio.
