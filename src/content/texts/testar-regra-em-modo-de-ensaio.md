> [!definicao]
>
> No **modo de ensaio** (*dry-run*), o proxy avalia a regra com pedidos de verdade, anota "eu teria barrado este" e **deixa passar**. Você descobre quem seria atingido antes de atingir alguém.

> [!analogia] O ensaio do alarme novo
>
> Na primeira semana, o alarme da loja fica ligado **com a sirene muda**. Um caderno anota cada disparo: 7h02, a faxineira; 13h, o sol na janela. Você ajusta. Só quando o caderno fica limpo a sirene é ligada.

```animacao
alarme-sem-sirene-istio
```

## Uma regra perigosa

A ideia é trancar o `/headers` do `pedidos`. Alguém usa isso? Pergunte ao tráfego:

```yaml ensaio.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata:
  name: tranca-headers
  annotations:
    istio.io/dry-run: "true"       # avalia, anota e não barra
spec:
  selector: { matchLabels: { app: pedidos } }
  action: DENY
  rules:
    - to: [{ operation: { paths: ["/headers"] } }]
```

```bash
kubectl apply -f ensaio.yaml
istioctl proxy-config log deploy/pedidos --level rbac:debug
```

```bash
for c in get headers headers ip; do
  kubectl exec deploy/site -- curl -s -o /dev/null -w "$c %{http_code}\n" pedidos/$c
done
```

```text os clientes não percebem nada
get 200
headers 200
headers 200
ip 200
```

## O caderno

```bash
kubectl logs deploy/pedidos -c istio-proxy | grep -oE 'shadow (denied|allowed).*'
```

```text saída
      2 shadow allowed, matched policy none
      2 shadow denied, matched policy ns[default]-policy[tranca-headers]-rule[0]
```

`shadow` quer dizer "na sombra": a decisão que **teria** sido tomada. Dois pedidos cairiam, os dois do `/headers`.

## O caderno em número

Registro em modo `debug` é barulhento demais para uma semana. O proxy também conta:

```bash
kubectl exec deploy/pedidos -c istio-proxy -- \
  pilot-agent request GET stats/prometheus 2>/dev/null | grep 'dry_run.*8080'
```

```text saída
envoy_http_rbac{authz_dry_run_action="deny",authz_dry_run_result="allowed",http_conn_manager_prefix="inbound_0.0.0.0_8080"} 2
envoy_http_rbac{authz_dry_run_action="deny",authz_dry_run_result="denied",http_conn_manager_prefix="inbound_0.0.0.0_8080"} 2
```

O rótulo `authz_dry_run_result="denied"` é o que interessa. Com o Prometheus, dá para deixar a pergunta em um painel e olhar no fim da semana.

## Ligar a sirene

```bash
kubectl annotate authorizationpolicy tranca-headers istio.io/dry-run-
kubectl exec deploy/site -- curl -s -w ' %{http_code}\n' pedidos/headers
```

```text saída
Warning: configured AuthorizationPolicy will deny all traffic to TCP ports under its scope due to the use of only HTTP attributes in a DENY rule; it is recommended to explicitly specify the port
authorizationpolicy.security.istio.io/tranca-headers annotated
RBAC: access denied 403
```

Tire a anotação, e a regra passa a valer. Colocar de volta desarma.

**O ciclo de uma regra nova**

```fluxo
Escrever com a anotação de ensaio
Deixar um ciclo completo do negócio
Zerar o caderno: ajustar a regra ou o cliente
Tirar a anotação, em horário de gente acordada
Se algo cair, pôr a anotação de volta
```

## O que o ensaio não faz

- Está em **fase alfa**: pode mudar entre versões, e a documentação avisa.
- Vale para `ALLOW` e `DENY` no sidecar e no gateway. O ztunnel não ensaia.
- Vários ensaios `ALLOW` ao mesmo tempo são avaliados **juntos**, separados das regras que valem de verdade.

```ramos
A regra está pronta para valer?
O caderno tem recusas que você esperava -> pode ligar
Tem recusa que você não reconhece -> descubra quem é antes
Está vazio -> houve tráfego? Vazio sem tráfego não prova nada
```

> [!nao] Achar que o ensaio protege
>
> Uma regra de ensaio esquecida é uma porta aberta com placa de "fechado". Liste de vez em quando as que têm a anotação: `kubectl get authorizationpolicy -A -o yaml | grep -B8 'dry-run: "true"'`.

> [!atencao] Primeiro o caderno, depois a sirene
>
> Com `istio.io/dry-run: "true"` a regra só anota. Leia `shadow denied` no registro ou na métrica, ajuste, e tire a anotação quando não houver surpresa.
