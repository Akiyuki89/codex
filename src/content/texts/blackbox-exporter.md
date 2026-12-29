> [!definicao]
>
> O **Blackbox Exporter** testa um serviço **por fora**, como faria um cliente: abre a página, mede o tempo, confere o certificado e diz se passou. *Black box* é “caixa-preta”: ele não sabe nem precisa saber o que há lá dentro.

> [!analogia] O cliente misterioso
>
> A loja contrata alguém para **fingir que é cliente**. Ele entra, pede, cronometra e anota: porta aberta, atendimento em 2 minutos, luz queimada no banheiro. O gerente pode jurar que está tudo bem. O cliente misterioso conta o que **quem chega** encontra.

```animacao
cliente-misterioso
```

## Por que olhar de fora

Todas as métricas da API podem estar perfeitas, e o site, fora do ar. O endereço não renovado, o certificado vencido, o firewall mudado: nada disso passa pela sua API. Se o pedido não chega, ela só vê silêncio.

## Os módulos

Um **módulo** é um tipo de teste:

```yaml blackbox.yml
modules:
  site_ok:
    prober: http
    timeout: 5s
    http:
      preferred_ip_protocol: ip4
      valid_status_codes: [200]
      fail_if_body_not_matches_regexp: ["calabresa"]

  site_https:
    prober: http
    timeout: 5s
    http:
      preferred_ip_protocol: ip4
      fail_if_not_ssl: true
      tls_config: { insecure_skip_verify: true }
```

O primeiro exige status 200 **e** que a página contenha a palavra `calabresa`. Página de erro com status 200 existe, e é mais comum do que parece.

O segundo aceita o nosso certificado de teste, feito em casa. Em um site de verdade, **não** use `insecure_skip_verify`.

O `preferred_ip_protocol` evita um susto comum: por padrão ele tenta o endereço no formato IPv6 primeiro, e o teste falha se o serviço só atende em IPv4.

Além de `http`, há `tcp`, `icmp` (o *ping*), `dns` e `grpc`.

## Um teste à mão

```bash
curl -s 'localhost:9115/probe?module=site_ok&target=http://localhost:8000/cardapio' \
  | grep -E '^probe_(success|duration|http_status|http_duration)'
```

```text saída
probe_duration_seconds 0.003116181
probe_http_duration_seconds{phase="connect"} 0.000274105
probe_http_duration_seconds{phase="processing"} 0.002096694
probe_http_duration_seconds{phase="resolve"} 0.000284863
probe_http_duration_seconds{phase="tls"} 0
probe_http_duration_seconds{phase="transfer"} 0.000122135
probe_http_status_code 200
probe_success 1
```

O teste acontece **na hora** da visita. O tempo vem dividido em etapas: achar o endereço, conectar, combinar a criptografia, esperar o servidor pensar e receber. Se `processing` cresce, o problema é a API. Se `resolve` cresce, é o DNS.

## O truque do relabeling

Aqui está a parte que confunde todo mundo. O Prometheus precisa visitar o **exporter**, dizendo a ele qual **site** testar:

```yaml prometheus.yml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: site
    metrics_path: /probe
    params:
      module: [site_ok]
    static_configs:
      - targets:
          - http://localhost:8000/cardapio
          - http://localhost:8000/promocoes
    relabel_configs:
      - source_labels: [__address__]
        target_label: __param_target      # o site vira parâmetro
      - source_labels: [__param_target]
        target_label: instance            # e também o nome na métrica
      - target_label: __address__
        replacement: localhost:9115       # e a visita vai ao exporter
```

As três regras, em ordem: copie o site para o parâmetro `target`. Copie também para `instance`, para saber de quem é o resultado. Troque o destino da visita pelo endereço do exporter.

```promql
probe_success
```

```text resposta
probe_success{instance="http://localhost:8000/promocoes", job="site"} => 0
probe_success{instance="http://localhost:8000/cardapio", job="site"} => 1
```

A página de promoções não existe, e o teste percebeu.

## O certificado que vai vencer

Todo site com `https` tem um certificado com data de validade. Quando vence, o navegador mostra uma tela de perigo, e as vendas param. O Blackbox informa a data:

```promql
(probe_ssl_earliest_cert_expiry - time()) / 86400
```

```text resposta
{instance="https://localhost:8443", job="certificado"} => 11.999861377314836
```

São os **dias** que faltam. 86.400 é a quantidade de segundos em um dia. Um alerta com `< 14` dá duas semanas para agir. Mesmo com renovação automática vale a pena: ela também falha, e em silêncio.

## O alerta principal

```yaml
- alert: SiteForaDoAr
  expr: probe_success{job="site"} == 0
  for: 2m
```

Este é o melhor primeiro alerta de qualquer sistema. Diz o que o cliente está vivendo, sem palpite sobre a causa.

## De onde testar

Se o Blackbox roda **na mesma máquina** do site, ele não percebe a queda da internet nem a da máquina. Coloque-o em outro provedor, ou em outra região. Para um site público, os testes do Grafana Cloud e de serviços parecidos fazem isso de várias cidades.

> [!nao] Conferir só o status
>
> Uma página de “voltamos já” costuma responder 200. Exija um texto que só aparece quando tudo funciona.

> [!atencao] Cada teste é um acesso de verdade
>
> Testar a cada 5 segundos uma página pesada soma 17 mil acessos por dia. E nunca aponte o teste para um endereço que **faz** algo, como criar um pedido.
