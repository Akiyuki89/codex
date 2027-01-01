> [!definicao]
>
> O **MeshConfig** guarda as escolhas que valem para o **mesh inteiro**: registrar ou não os pedidos, deixar ou não sair para a internet, qual é o domínio de confiança.

> [!analogia] O regimento do condomínio
>
> O regimento diz o silêncio depois das 22 horas **para todos**. O bloco C pode ter um aviso próprio, mais específico. Quem não tem aviso segue o regimento, e mudar o regimento exige um pouco mais de cuidado que trocar um aviso.

```animacao
regimento-do-condominio-istio
```

## Onde mora

```bash
kubectl get configmap istio -n istio-system -o jsonpath='{.data.mesh}'
```

```text saída
defaultConfig:
  discoveryAddress: istiod.istio-system.svc:15012
  image:
    imageType: distroless
  proxyMetadata:
    ISTIO_META_ENABLE_HBONE: "true"
defaultProviders:
  metrics:
  - prometheus
enablePrometheusMerge: true
rootNamespace: istio-system
serviceScopeConfigs:
- scope: GLOBAL
  servicesSelector:
    matchExpressions:
    - key: istio.io/global
      operator: In
      values:
      - "true"
trustDomain: cluster.local
```

Só aparece o que foi escolhido. O resto usa o valor padrão.

## Os campos que mais importam

| Campo | O que decide | Padrão |
| --- | --- | --- |
| `accessLogFile` | Registrar cada pedido | Desligado |
| `outboundTrafficPolicy.mode` | Sair para destinos desconhecidos | `ALLOW_ANY` (pode) |
| `trustDomain` | O começo de toda identidade | `cluster.local` |
| `enableAutoMtls` | Cifrar sozinho quando os dois lados podem | Ligado |
| `defaultConfig` | Ajustes de cada proxy | Vários |
| `defaultHttpRetryPolicy` | Quantas novas tentativas | 2 |
| `extensionProviders` | Endereços de quem recebe registros, rastros e pedidos de autorização | Vazio |
| `discoverySelectors` | Que namespaces o istiod observa | Todos |

## Mudar do jeito certo

Volte ao arquivo de instalação, acrescente e instale de novo:

```yaml mesh.yaml
apiVersion: install.istio.io/v1alpha1
kind: IstioOperator
spec:
  profile: ambient
  meshConfig:
    accessLogFile: /dev/stdout
    accessLogEncoding: JSON
```

```bash
istioctl install -f mesh.yaml -y
kubectl exec deploy/site -- curl -s -o /dev/null pedidos/status/418
kubectl logs deploy/site -c istio-proxy --tail=1 | jq '{path, response_code, duration}'
```

```text saída
{
  "path": "/status/418",
  "response_code": 418,
  "duration": 7
}
```

O pod do site **não foi reiniciado**, e o registro começou a aparecer: essa opção viaja pelo mesmo canal das regras.

> [!sim] Editar o ConfigMap com `kubectl edit`
>
> Funciona na hora e some na próxima instalação, porque o arquivo não sabe da sua mudança. Serve para uma emergência; depois, passe para o arquivo.

## O que vale na hora, e o que não

```ramos
O campo está dentro de defaultConfig?
Não -> O istiod percebe e avisa os proxies em segundos
Sim -> O proxy lê isso ao nascer: recrie os pods
```

## Do geral para o específico

Quase tudo aqui tem uma versão mais fina, que ganha do geral:

**Quem ganha**

```fluxo
MeshConfig vale para todos
Uma regra em istio-system vale para todos e ganha dele
Uma regra no namespace ganha da anterior
Uma regra com seletor de pods ganha de todas
```

Para registros, rastros e métricas, o projeto recomenda a [Telemetry API](/conceitos/telemetry-api) em vez do MeshConfig: ela já nasceu com esses níveis.

> [!nao] Trocar o trustDomain com o mesh no ar
>
> Ele faz parte do nome de **todos** os serviços. As permissões escritas com o nome antigo deixam de casar. Escolha no primeiro dia, ou use `trustDomainAliases` para aceitar os dois durante a troca.

> [!atencao] Regimento no Git
>
> O MeshConfig vale para todos, mora no ConfigMap `istio` e se muda pelo arquivo de instalação. O que está em `defaultConfig` só vale em pods novos.
