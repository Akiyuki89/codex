> [!definicao]
>
> **Sair do Istio** é tirar o mesh de um cluster que está atendendo gente. Não é um fracasso: o time encolheu, o problema sumiu, outra ferramenta serve melhor. O segredo é a **ordem**, porque desinstalar primeiro derruba tudo de uma vez.

> [!analogia] Tirar o andaime do prédio
>
> Ninguém começa pela **base**. Primeiro se confere se a parede se segura sozinha. Depois sai o andar de cima, o do meio, e a base por último. Quem puxa a base primeiro economiza dez minutos e perde o prédio.

```animacao
tirar-o-andaime-istio
```

## O que você vai perder

Antes de decidir, faça a lista do que está em uso:

```bash
for tipo in $(kubectl api-resources -o name | grep 'istio.io$'); do
  n=$(kubectl get "$tipo" -A --no-headers 2>/dev/null | wc -l)
  if [ "$n" -gt 0 ]; then echo "$n $tipo"; fi
done
```

```text saída
1 destinationrules.networking.istio.io
1 virtualservices.networking.istio.io
1 authorizationpolicies.security.istio.io
1 peerauthentications.security.istio.io
```

| O mesh fazia | Quem faz depois |
| --- | --- |
| Cifra entre serviços | A rede (Cilium ou WireGuard no nó), ou TLS em cada programa |
| Quem fala com quem | [NetworkPolicy](/conceitos/networkpolicy), por endereço e porta |
| Repetição e prazo | Uma biblioteca em cada programa |
| Canário por peso | Gateway API em outro controlador, só na entrada |
| Métricas de pedido | O próprio programa, com OpenTelemetry |

Se três dessas linhas doem, talvez o problema seja o **tamanho** da instalação, e não o Istio. Trocar sidecar por [ambient](/conceitos/sidecar-ou-ambient), ou deixar só os namespaces que precisam, resolve muitos casos.

## Um vigia durante a saída

```bash vigia.sh
# vigia.sh : um pedido a cada 0,2 s, contando as respostas
kubectl exec -n vendas deploy/site -c site -- sh -c '
  for i in $(seq '"$1"'); do
    curl -s -m 3 -o /dev/null -w "%{http_code}\n" frete.default; sleep 0.2
  done' | sort | uniq -c
```

O vigia fica em `vendas`, que é o **último** a sair, e chama o `frete`, em `default`.

## Passo 1: afrouxar

```bash
kubectl patch peerauthentication default -n istio-system --type merge \
  -p '{"spec":{"mtls":{"mode":"PERMISSIVE"}}}'
kubectl delete authorizationpolicies -A --all
```

Com `STRICT`, o primeiro serviço que perder o proxy fica mudo com os outros. As permissões por identidade também param de funcionar, porque a identidade vem do mTLS. Ponha as NetworkPolicies **antes** de apagar.

Procure também `ISTIO_MUTUAL` nos DestinationRules: ele obriga mTLS com quem já não tem proxy.

## Passo 2: um namespace por vez

```bash
kubectl label namespace default istio-injection-
kubectl rollout restart deployment -n default
```

```text o que o vigia viu enquanto os proxies saíam
    149 200
      1 503

      4 1/1 Running
```

Um contêiner por pod: sem proxy. E `vendas`, ainda no mesh, continua falando com `default`.

Se aparecer um `503` solto, é do reinício: o pod velho sai enquanto um pedido ainda está a caminho dele, e no laboratório há uma cópia só de cada versão. Com duas ou mais, e uma pausa antes de desligar (`preStop`), o risco cai bastante.

A rota 90/10, no entanto, só vale para quem **chama** com proxy. O que sai de `default` agora recebe a divisão comum do Kubernetes.

## Passo 3: o último

```bash
kubectl label namespace vendas istio-injection-
kubectl rollout restart deployment -n vendas
istioctl proxy-status          # tem que vir vazio
```

```text só sobram os da própria instalação
NAME                      VERSION
ztunnel-....istio-system  1.32.2
```

E os **gateways**? Se a entrada é um Gateway do Istio, suba o controlador novo ao lado, aplique as mesmas `HTTPRoute` nele, mude o DNS e espere o tráfego secar. Rotas em `VirtualService` precisam ser reescritas antes.

## Passo 4: a base do andaime

```bash
bash copia.sh                          # o mesh.json do artigo de backup
istioctl uninstall --purge -y
kubectl delete namespace istio-system
```

```bash
kubectl api-resources -o name | grep -c 'istio.io$'
bash vigia.sh 50
```

```text nenhum tipo do Istio, e o tráfego segue
0
     50 200
```

O `--purge` apaga também os tipos novos, e com eles **todas** as regras que sobraram. É por isso que a cópia vem antes.

```ramos
Para onde você vai?
Outro mesh -> um namespace por vez, com cada um em UM mesh só
Só a entrada -> outro controlador da Gateway API, com as mesmas rotas
Nada -> bibliotecas nos programas e NetworkPolicy
```

**A saída, na ordem**

```fluxo
Lista do que está em uso, e quem assume cada coisa
PERMISSIVE, e NetworkPolicy no lugar das permissões
Um namespace por vez: sem etiqueta, e reinício
Gateways: o novo ao lado, e o DNS
Cópia, uninstall, apagar o namespace
```

> [!nao] Começar pelo istioctl uninstall
>
> O istiod some, e os proxies ficam nos pods, órfãos, com a última configuração. No dia seguinte os certificados vencem, e aí as chamadas param todas juntas, longe da causa.

> [!atencao] De cima para baixo
>
> Afrouxe, tire os proxies por namespace, troque a entrada e só então remova o istiod. Quem escreveu rotas em Gateway API leva quase tudo.
