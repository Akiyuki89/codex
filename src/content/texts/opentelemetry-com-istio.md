> [!definicao]
>
> O **OpenTelemetry** é o padrão aberto para rastros, métricas e logs. O Envoy manda os trechos no formato dele, o **OTLP**, para um **coletor**. O coletor filtra, junta e entrega ao Jaeger, ao Tempo ou a um serviço pago.

> [!analogia] O centro de distribuição
>
> As fábricas não entregam na casa de ninguém. Mandam tudo para **um galpão**, com um tipo de caixa só. O galpão confere, separa e despacha: loja, exportação, troca. A loja mudou de endereço? As fábricas nem ficam sabendo.

```animacao
galpao-de-entregas-istio
```

## Três peças

**Do proxy à tela**

```fluxo
O Envoy mede o trecho
Manda por OTLP ao coletor, na 4317
O coletor junta em lotes e filtra
O coletor exporta para a ferramenta que você escolheu
```

## 1. O coletor

Um coletor mínimo, que só escreve no próprio registro o que recebeu. Serve para conferir se os trechos chegam:

```yaml coletor.yaml
apiVersion: v1
kind: ConfigMap
metadata: { name: coletor, namespace: observabilidade }
data:
  config.yaml: |
    receivers:
      otlp:
        protocols:
          grpc: { endpoint: 0.0.0.0:4317 }
    exporters:
      debug: { verbosity: detailed }      # troque pelo endereço da sua ferramenta
    service:
      pipelines:
        traces: { receivers: [otlp], exporters: [debug] }
---
apiVersion: v1
kind: Service
metadata: { name: coletor, namespace: observabilidade }
spec:
  selector: { app: coletor }
  ports: [{ name: grpc-otlp, port: 4317 }]     # o "grpc-" no nome importa
```

O Deployment usa a imagem `otel/opentelemetry-collector`. O pacote do Istio traz um exemplo completo em `samples/open-telemetry/otel.yaml`.

## 2. O provedor

```yaml mesh.yaml
apiVersion: install.istio.io/v1alpha1
kind: IstioOperator
spec:
  profile: ambient
  meshConfig:
    enableTracing: true
    extensionProviders:
      - name: rastros                   # o nome que os Telemetry vão usar
        opentelemetry:
          service: coletor.observabilidade.svc.cluster.local
          port: 4317
```

```bash
istioctl install -f mesh.yaml -y
```

Até aqui **nada acontece**. O provedor é um endereço na agenda; falta alguém ligar.

## 3. Quem manda, e quanto

```yaml rastros.yaml
apiVersion: telemetry.istio.io/v1
kind: Telemetry
metadata:
  name: rastros
  namespace: istio-system            # o mesh inteiro
spec:
  tracing:
    - providers: [{ name: rastros }]
      randomSamplingPercentage: 100  # tudo, só para estudar
      customTags:
        ambiente: { literal: { value: aula } }
        plano:    { header: { name: x-plano, defaultValue: nenhum } }
```

```bash
kubectl apply -f rastros.yaml
kubectl exec deploy/site -- curl -s -H 'x-plano: ouro' frete
kubectl logs -n observabilidade deploy/coletor
```

```text um trecho, como o coletor o recebeu (com cortes)
    Trace ID       : 76b344d8532e9c51f45b387e84ace786
    Parent ID      : 
    ID             : c1af2478fdfe1354
    Name           : frete.default.svc.cluster.local:80/*
    Kind           : Client
    Start time     : 2026-12-31 21:54:00.898609 +0000 UTC
    End time       : 2026-12-31 21:54:00.902849 +0000 UTC
     -> http.method: Str(GET)
     -> upstream_cluster: Str(outbound|80||frete.default.svc.cluster.local)
     -> http.status_code: Str(200)
     -> response_flags: Str(-)
     -> ambiente: Str(aula)
     -> istio.canonical_service: Str(site)
     -> plano: Str(ouro)
```

As duas etiquetas nossas estão lá. `plano` veio do cabeçalho do pedido, e com ela dá para procurar "rastros lentos de quem é ouro".

## O programa que desenha a árvore

Este é o `arvore.mjs` usado no módulo. Ele lê o registro do coletor e liga cada trecho ao pai, pelo `Parent ID`:

```js arvore.mjs
import { readFileSync } from "node:fs";
const trechos = [];
let s;
for (const l of readFileSync(0, "utf8").split("\n")) {
  let m;
  if (/^Span #/.test(l)) trechos.push((s = { a: {} }));
  else if (!s) continue;
  else if ((m = l.match(/^\s+(Trace ID|Parent ID|ID|Name|Kind|Start time|End time)\s*: (.*)$/))) s[m[1]] = m[2].trim();
  else if ((m = l.match(/^\s+-> ([\w.:]+): \w+\((.*)\)$/))) s.a[m[1]] = m[2];
}
const ms = (t) => Date.parse(t.replace(/^(\S+) (\S+?)(\.\d{1,3})?\d* .*/, "$1T$2$3Z"));
const dur = (x) => ms(x["End time"]) - ms(x["Start time"]);

for (const t of new Set(trechos.map((x) => x["Trace ID"]))) {
  const meus = trechos.filter((x) => x["Trace ID"] === t);
  const ids = new Set(meus.map((x) => x.ID));
  console.log("rastro", t.slice(0, 8));
  const desce = (pai, n) => meus
    .filter((x) => (pai ? x["Parent ID"] === pai.ID : !ids.has(x["Parent ID"])))
    .forEach((x) => {
      console.log("  ".repeat(n), x.a["istio.canonical_service"], x.Kind, dur(x), "ms");
      desce(x, n + 1);
    });
  desce(null, 1);
}
```

Uma ferramenta de verdade faz isso com busca, cores e linha do tempo.

## Por que não mandar direto?

```ramos
Coletor no meio, ou direto?
Um cluster, uma ferramenta, estudo -> direto resolve
Trocar de ferramenta um dia -> coletor: muda-se um arquivo
Senha do fornecedor -> coletor: ela fica em um lugar só
Guardar só os rastros com erro -> coletor, com amostragem no fim
```

> [!nao] Chamar a porta de `otlp` no Service
>
> O Istio descobre o protocolo pelo nome da porta. Sem o começo `grpc`, ele trata a conexão como TCP comum, e os trechos podem nunca chegar, sem erro visível. Use `grpc-otlp`, como em [Nome da porta](/conceitos/nome-da-porta-e-protocolo-no-istio).

> [!atencao] Endereço no mesh, vontade no Telemetry
>
> `extensionProviders` diz para onde; `Telemetry` diz quem e quanto; o coletor decide o destino final. Se nada chega, confira nessa ordem.
