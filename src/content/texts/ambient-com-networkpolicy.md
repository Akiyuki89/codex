> [!definicao]
>
> A **NetworkPolicy** do Kubernetes filtra por endereço e porta, na rede. O ambient muda a **porta** em que o tráfego chega, e uma política antiga pode bloquear o mesh sem querer. O ajuste é liberar a **15008**.

> [!analogia] O portão e o crachá
>
> O condomínio tem um **portão** que só abre para carros na faixa certa, e um **porteiro** que confere crachá. Se as visitas passam a vir de van, por outra faixa, e ninguém avisa o portão, elas ficam do lado de fora, com o crachá correto na mão.

```animacao
portao-e-cracha-istio
```

## A política que funcionava

O frete só aceita a porta do programa, a 5678:

```yaml frete-rede.yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: frete-rede }
spec:
  podSelector: { matchLabels: { app: frete } }
  ingress:
    - ports: [{ port: 5678 }]
```

```bash
kubectl apply -f frete-rede.yaml
kubectl exec deploy/site -- curl -s -m 4 frete
```

```text saída
frete v1
```

## Entra o mesh

```bash
kubectl label namespace default istio.io/dataplane-mode=ambient
kubectl exec deploy/site -- curl -sS -m 4 frete
```

```text saída
namespace/default labeled
curl: (28) Operation timed out after 4002 milliseconds with 0 bytes received
command terminated with exit code 28
```

Bloqueado. O tráfego agora chega na **15008**, e a política só conhece a 5678.

## O ajuste

```yaml frete-rede-ambient.yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: frete-rede }
spec:
  podSelector: { matchLabels: { app: frete } }
  ingress:
    - ports: [{ port: 15008 }] # o túnel do mesh
    - from: [{ ipBlock: { cidr: 169.254.7.127/32 } }] # as sondas do Kubernetes
```

```bash
kubectl apply -f frete-rede-ambient.yaml
kubectl exec deploy/site -- curl -s -m 4 frete
```

```text saída
frete v1
```

Repare que a 5678 **saiu** da lista. Agora só se entra pelo túnel, com identidade. Um pod fora do mesh bate na 5678 e encontra a porta fechada pela rede. Durante a mudança, mantenha as duas; feche a antiga no fim.

## As sondas

O Kubernetes pergunta a cada pod "está vivo?" a partir da própria máquina, sem cifra. O ambient dá a essas perguntas um endereço fixo de origem, **`169.254.7.127`** (em IPv6, `fd16:9254:7127:1337:ffff:ffff:ffff:ffff`), para reconhecê-las e deixá-las entrar.

Se a sua rede aplica políticas também às sondas, libere esse endereço, como no exemplo. Sem isso, o pod entra no mesh e começa a ser reiniciado por "não responder".

```ramos
O pod parou de responder depois de entrar no ambient
As chamadas dão timeout -> Libere a porta 15008 na entrada
Quem chama também tem regra de saída -> Libere a 15008 na saída
Ele reinicia sozinho, com "probe failed" -> Libere 169.254.7.127
Nenhuma dessas -> Veja o registro do ztunnel
```

## Quem faz o quê

| | NetworkPolicy | AuthorizationPolicy |
| --- | --- | --- |
| Decide por | Endereço, etiqueta e porta | Identidade com certificado |
| Quem cumpre | A rede do cluster | ztunnel ou waypoint |
| Se o mesh cair | Continua valendo | Não |
| Lê HTTP | Não | No waypoint, sim |

Use as **duas**. A primeira segura o que nem devia chegar; a segunda decide entre os que chegam.

> [!nao] Conferir a política só com o programa fora do mesh
>
> Uma regra que nega por padrão em todo o cluster precisa das duas exceções **antes** de qualquer namespace entrar no ambient. Ponha isso na lista de preparação.

> [!atencao] Avise o portão
>
> Porta 15008 na entrada (e na saída, se houver regra) e `169.254.7.127` para as sondas. Depois, feche a porta antiga: só entra quem vem pelo túnel.
