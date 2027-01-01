> [!definicao]
>
> Atualizar o ambient é trocar quatro peças em **ordem**: istiod, agente CNI, ztunnel e waypoints. A que pede cuidado é o **ztunnel**, porque cada um atende todos os pods de uma máquina.

> [!analogia] Trocar o elevador do prédio
>
> Primeiro a **central** nova, que ainda entende os elevadores antigos. Depois, um elevador por vez. Quem está dentro na hora desce e pega outro. Troca de dia, com todos parados ao mesmo tempo, seria confusão na portaria.

```animacao
trocar-o-elevador-istio
```

## A ordem

| Passo | Peça | O que se sente |
| --- | --- | --- |
| 1 | Tipos (CRDs) e **istiod** | Nada: os proxies seguem com as últimas regras |
| 2 | **Agente CNI** | Pods novos esperam alguns segundos para nascer |
| 3 | **ztunnel** | Ligações daquela máquina podem cair |
| 4 | **Waypoints** | Troca comum de Deployment |

A regra de versões: CNI e ztunnel na versão **1.x** funcionam com um istiod **1.x** ou **1.x+1**. Por isso o istiod vai na frente, e nunca se pula versão.

Com `istioctl upgrade`, a ordem é cuidada por ele. Com Helm, são quatro comandos, nesta sequência:

```bash trecho
helm upgrade istio-base istio/base    -n istio-system
helm upgrade istiod     istio/istiod  -n istio-system --set profile=ambient --wait
helm upgrade istio-cni  istio/cni     -n istio-system --set profile=ambient --wait
helm upgrade ztunnel    istio/ztunnel -n istio-system --wait
```

## O que acontece na troca do ztunnel

O teste: o site chama o frete sem parar, com ligações curtas, e baixa um arquivo lento por **uma** ligação longa. No meio, trocamos o ztunnel.

```bash
kubectl exec deploy/site -- sh -c '
  for i in $(seq 500); do
    curl -s -o /dev/null -m 3 -w "%{http_code}\n" frete; sleep 0.05
  done' > curtas.txt &
kubectl exec deploy/site -- curl -s -o /dev/null -w 'longa: %{http_code}, %{size_download} de 200 bytes, %{time_total}s\n' \
  'pedidos/drip?duration=60s&numbytes=200' > longa.txt &

sleep 4
kubectl rollout restart daemonset/ztunnel -n istio-system
kubectl rollout status  daemonset/ztunnel -n istio-system | tail -1
wait
sort curtas.txt | uniq -c
cat longa.txt
```

```text saída
daemonset.apps/ztunnel restarted
daemon set "ztunnel" successfully rolled out
    500 200
longa: 200, 95 de 200 bytes, 30.389770s
```

As curtas quase não percebem: o ztunnel novo assume as portas antes de o velho sair. A longa é outra história: o velho espera um tempo (30 segundos, por padrão) para ela acabar e então a **corta**.

## Como diminuir o susto

- **Uma máquina por vez**, que já é o padrão do DaemonSet.
- **Aumente a espera** (`terminationGracePeriodSeconds` do ztunnel) se há ligações longas.
- Em produção exigente, **esvazie a máquina** antes: `kubectl drain`, troca, libera.
- Programas com ligação longa precisam **saber reconectar**, com ou sem mesh.

**Uma atualização tranquila**

```fluxo
istioctl experimental precheck, com a versão nova
Atualizar primeiro o ambiente de testes
istiod, e conferir istioctl version
CNI e ztunnel, em horário calmo
Waypoints, aos poucos se forem críticos
```

O waypoint pode ser trocado [com uma parte do tráfego](/conceitos/trocar-de-waypoint-aos-poucos) antes de receber tudo.

> [!nao] Atualizar o ztunnel antes do istiod
>
> Um ztunnel mais novo que o istiod não é uma combinação testada. Se algo falhar, a máquina inteira fica sem mesh. A central vem antes dos elevadores.

> [!atencao] Central primeiro, elevadores um a um
>
> istiod, CNI, ztunnel, waypoints. Ligações curtas quase não sentem; as longas caem depois da espera. Troque em horário calmo.
