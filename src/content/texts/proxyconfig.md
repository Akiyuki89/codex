> [!definicao]
>
> **ProxyConfig** é o conjunto de ajustes que o proxy lê **quando nasce**: quantas linhas de trabalho usar, que variáveis receber, quanto esperar no fim. Não tem nada a ver com rotas.

> [!analogia] A regulagem do banco do carro
>
> Ajustar o banco e o espelho é feito **antes de sair**, e cada motorista tem o seu. Não muda o caminho nem o destino. E mudar com o carro andando não é boa ideia: pare, ajuste, siga.

```animacao
regular-o-banco-istio
```

## Três alcances

| Onde | Vale para |
| --- | --- |
| `meshConfig.defaultConfig` | Todos |
| Recurso `ProxyConfig` no namespace | Aquele namespace, ou os pods do seletor |
| Anotação `proxy.istio.io/config` no pod | Só aquele pod |

O mais específico ganha.

## Com o recurso

```yaml proxy.yaml
apiVersion: networking.istio.io/v1beta1
kind: ProxyConfig
metadata: { name: site }
spec:
  selector: { matchLabels: { app: site } }
  concurrency: 1 # linhas de trabalho do Envoy
  environmentVariables:
    EXIT_ON_ZERO_ACTIVE_CONNECTIONS: "true" # no fim, espere as ligações acabarem
```

Aplicado, e nada mudou no pod que já existia:

```bash
kubectl apply -f proxy.yaml
threads() { kubectl exec deploy/$1 -c istio-proxy -- pilot-agent request GET server_info |
  jq -r '"\(.command_line_options.concurrency) linha(s)"'; }
threads site
```

```text saída
2 linha(s)
```

Recrie e compare:

```bash
kubectl rollout restart deployment site
kubectl rollout status deployment site
threads site
threads pedidos
```

```text saída
deployment.apps/site restarted
deployment "site" successfully rolled out
1 linha(s)
2 linha(s)
```

O do site mudou; o de `pedidos`, fora do seletor, ficou como estava. O número padrão é calculado a partir do limite de processador do proxy.

## Com a anotação

```yaml trecho
template:
  metadata:
    annotations:
      proxy.istio.io/config: |
        concurrency: 1
        terminationDrainDuration: 20s
```

## O que se costuma ajustar

- **concurrency**: mais linhas aguentam mais pedidos e gastam mais memória. Duas bastam para quase todos.
- **terminationDrainDuration**: quanto o proxy espera, na saída, para as chamadas em curso acabarem.
- **holdApplicationUntilProxyStarts**: segura o programa até o proxy ficar pronto. Com o [sidecar nativo](/conceitos/sidecar-do-istio), a ordem já é essa.

```ramos
O que eu quero mudar?
Memória e processador do proxy -> Anotações sidecar.istio.io/proxyCPU e proxyMemory
Linhas de trabalho, espera, variáveis -> ProxyConfig
Para onde vai o tráfego -> Regras de rota: nada disto
Registro e rastro -> Telemetry API
```

O ProxyConfig vale para sidecars e gateways. O ztunnel tem os ajustes dele na instalação.

> [!nao] Mudar e concluir que "não funciona"
>
> A mudança só entra em pods novos. Sem `rollout restart`, metade da equipe jura que aplicou e a outra metade jura que não.

> [!atencao] Ajuste o banco antes de sair
>
> ProxyConfig mexe no proxy, e nunca no caminho. Use o recurso para um grupo, a anotação para um pod, e recrie os pods para valer.
