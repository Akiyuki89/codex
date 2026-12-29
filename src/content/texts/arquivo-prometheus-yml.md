> [!definicao]
>
> O **`prometheus.yml`** é o arquivo de texto que diz ao Prometheus **quem visitar**, **de quanto em quanto tempo**, quais **regras** calcular e para onde mandar os **alertas**. É escrito em YAML, um formato em que o recuo das linhas mostra o que está dentro do quê.

> [!analogia] A escala do restaurante
>
> Um papel na parede diz: **padrão da casa**, turno de 8 horas. Embaixo, cada setor, com quem trabalha e as exceções. No rodapé, **para quem ligar** se houver problema. Quem chega lê uma folha só e sabe o que fazer. Rasurou a folha, ninguém entende mais nada.

```animacao
escala-do-restaurante
```

## O menor que funciona

```yaml minimo.yml
scrape_configs:
  - job_name: pizzaria
    static_configs:
      - targets: ["localhost:8000"]
```

Quatro linhas. O resto assume os valores padrão, como visitar uma vez por **minuto**.

## Os blocos

```yaml prometheus.yml
global:
  scrape_interval: 15s
  evaluation_interval: 15s
  external_labels:
    ambiente: producao

rule_files:
  - "regras/*.yml"

alerting:
  alertmanagers:
    - static_configs:
        - targets: ["localhost:9093"]

scrape_configs:
  - job_name: pizzaria
    static_configs:
      - targets: ["localhost:8000"]

  - job_name: maquinas
    scrape_interval: 60s
    static_configs:
      - targets: ["10.0.0.11:9100", "10.0.0.12:9100"]

storage:
  tsdb:
    retention:
      time: 30d
```

**`global`** são os padrões da casa:

- `scrape_interval`: de quanto em quanto tempo visitar.
- `evaluation_interval`: de quanto em quanto tempo calcular as regras.
- `external_labels`: rótulos que acompanham tudo o que **sai** deste Prometheus, como alertas. Dizem qual deles está falando.

**`rule_files`** aponta os arquivos com cálculos prontos e alertas. O asterisco pega todos da pasta.

**`alerting`** diz onde está o Alertmanager.

**`scrape_configs`** é a parte que mais cresce. Cada item é um **job**, um grupo de alvos do mesmo tipo. Um job pode mudar o padrão: aqui, as máquinas são visitadas a cada minuto.

**`storage`** define por quanto tempo guardar.

## O conferidor

O `promtool` vem no mesmo pacote. Ele lê o arquivo e os que ele cita:

```bash
promtool check config prometheus.yml
```

```text saída
Checking prometheus.yml
  SUCCESS: 1 rule files found
 SUCCESS: prometheus.yml is valid prometheus config file syntax

Checking regras/pizzaria.yml
  SUCCESS: 1 rules found
```

Agora três erros que todo mundo comete. **Um nome digitado errado:**

```text saída
Checking e1.yml

  FAILED: parsing YAML file e1.yml: yaml: unmarshal errors:
  line 21: field scrap_interval not found in type config.ScrapeConfig
```

**A lista sem colchetes:**

```text saída
Checking e2.yml

  FAILED: parsing YAML file e2.yml: yaml: unmarshal errors:
  line 18: cannot unmarshal !!str `localho...` into []string
```

**O tempo sem unidade:**

```text saída
Checking e3.yml

  FAILED: parsing YAML file e3.yml: not a valid duration string: "15"
```

Todos dizem a linha. Leva um segundo e evita descobrir o problema com o Prometheus já fora do ar.

## YAML em um minuto

- Recuo com **espaços**, sempre a mesma quantidade. Tab não vale.
- `chave: valor`, com espaço depois dos dois pontos.
- Traço no começo é item de **lista**.
- `[a, b]` é uma lista em uma linha só.
- `#` começa um comentário.
- Endereço com porta vai entre aspas, por segurança.

As unidades de tempo são `s`, `m`, `h`, `d`, `w` e `y`. Dá para combinar: `1h30m`.

## Senhas não moram aqui

Alguns alvos pedem senha. Em vez de escrevê-la, aponte para um arquivo que só o Prometheus consegue ler:

```yaml
  - job_name: pagamentos
    basic_auth:
      username: prometheus
      password_file: /etc/prometheus/segredos/pagamentos
```

Assim o `prometheus.yml` pode ir para o Git, e a senha não.

> [!nao] Crescer em um arquivo só
>
> Com 40 jobs, ninguém acha nada, e todos editam a mesma linha. Use `scrape_config_files`, que lê jobs de uma pasta, ou deixe as listas de alvos em arquivos separados.

> [!atencao] O check não visita ninguém
>
> `promtool check config` garante que o arquivo está **bem escrito**. Um endereço errado passa sem reclamação. Depois de publicar, olhe a página de alvos.
