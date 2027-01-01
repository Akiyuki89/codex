> [!definicao]
>
> O **Grafana** desenha gráficos a partir do Prometheus. O projeto Istio publica painéis **prontos**: você importa e já vê todos os serviços, com tráfego, erro e demora.

> [!analogia] O painel do carro
>
> Ninguém monta o velocímetro. Ele **vem no carro**, no lugar em que o olho alcança. Velocidade e combustível à vista; a pressão do óleo só acende se der problema. E o mecânico pluga outro painel, com cem números, que o motorista nunca vê.

```animacao
painel-do-carro-istio
```

A imagem do Grafana é grande e não coube no laboratório do curso. O que se lê aqui saiu dos **arquivos** dos painéis, que vêm no pacote do Istio, e as consultas foram executadas direto no Prometheus.

## O que vem na caixa

```bash
yq -r 'select(.kind == "ConfigMap") | .data | to_entries[]
  | select(.key | test("json$")) | .value | fromjson | .title' samples/addons/grafana.yaml
```

```text os painéis, e quantas consultas cada um faz
Istio Performance Dashboard        27
Istio Control Plane Dashboard      23
Istio Ztunnel Dashboard            15
Istio Wasm Extension Dashboard     12
Istio Mesh Dashboard               12
Istio Service Dashboard            76
Istio Workload Dashboard           71
```

## Qual abrir?

```ramos
O que você quer saber?
Está tudo bem? -> Mesh: a tabela com todos os serviços
O que há com o pedidos? -> Service: quem chama, com que erro
Qual versão ou cópia está mal? -> Workload
O istiod está saudável? -> Control Plane
E no modo ambient? -> Ztunnel
Quanto os proxies gastam? -> Performance
```

## Instalar

Para estudar, um comando: `kubectl apply -f samples/addons/grafana.yaml` e depois `istioctl dashboard grafana`. O arquivo já vem com os painéis e ligado ao Prometheus dos addons.

Se a empresa já tem um Grafana, importe pelo número, em **Dashboards > New > Import**:

| Painel | Número em grafana.com |
| --- | --- |
| Mesh | 7639 |
| Service | 7636 |
| Workload | 7630 |
| Control Plane | 7645 |
| Performance | 11829 |
| Wasm Extension | 13277 |
| Ztunnel | 21306 |

Cada versão do Istio publica uma **revisão**. Escolha a que cita a sua: uma métrica que mudou de nome deixa o gráfico em branco, sem erro nenhum.

## Dentro de um gráfico

O painel não tem segredo. O primeiro número do **Mesh** é uma consulta:

```text a consulta "Global Request Volume"
round(sum(rate(istio_requests_total{reporter=~"source|waypoint"}[$__rate_interval])), 0.01)
```

`$__rate_interval` é preenchido pelo Grafana conforme o tamanho da tela. Trocando por `1m`, ela roda em qualquer lugar:

```bash
kubectl exec deploy/site -- curl -s prometheus.istio-system:9090/api/v1/query --data-urlencode \
  'query=round(sum(rate(istio_requests_total{reporter=~"source|waypoint"}[1m])), 0.01)' |
  jq -r '.data.result[0].value[1] + " pedidos por segundo"'
```

```text saída
6.62 pedidos por segundo
```

E a "Global Success Rate", ao lado dela:

```bash
kubectl exec deploy/site -- curl -s prometheus.istio-system:9090/api/v1/query --data-urlencode \
  'query=100 * sum(rate(istio_requests_total{reporter=~"source|waypoint",response_code!~"5.."}[1m]))
         / sum(rate(istio_requests_total{reporter=~"source|waypoint"}[1m]))' |
  jq -r '.data.result[0].value[1] | tonumber * 10 | round / 10 | tostring + "% sem erro 5xx"'
```

```text saída
72.8% sem erro 5xx
```

O `reporter` é `source|waypoint`, para contar cada pedido uma vez só, nos dois modos do Istio.

## O seu painel

**Do pronto ao seu**

```fluxo
Importe o painel Service e use por duas semanas
Anote os três gráficos que você sempre olha
Crie um painel com eles, um por equipe
Guarde o JSON no Git e publique pela esteira
```

Não edite o painel importado: a próxima revisão passa por cima. Faça uma cópia.

> [!nao] Olhar o painel como vigia
>
> Ninguém percebe às três da manhã que uma linha subiu. O painel serve para **entender** depois do aviso. Quem avisa é o [alerta](/conceitos/alertas-para-o-istio).

> [!atencao] Mesh, Service, Workload
>
> Do geral para o detalhe, nessa ordem. Importe a revisão da sua versão, copie as consultas que ajudam e deixe a vigília para os alertas.
