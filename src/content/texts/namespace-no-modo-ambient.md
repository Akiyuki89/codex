> [!definicao]
>
> Para um namespace entrar no ambient, basta a etiqueta **`istio.io/dataplane-mode=ambient`**. O agente do Istio ajusta a rede dos pods **em funcionamento**, sem recriar nenhum.

> [!analogia] Trocar a água do prédio
>
> A companhia passa a usar um cano novo. Abre a válvula do andar, e a água já chega filtrada, **com a torneira aberta**. Se algo der errado, fecha a válvula, e volta a água de antes. Nenhum morador precisou sair de casa.

```animacao
valvula-do-andar-istio
```

## Ligue com o tráfego passando

O teste: um programa chama o frete sem parar, 20 vezes por segundo, e a gente liga e desliga o mesh no meio.

```bash
kubectl exec deploy/site -- sh -c '
  for i in $(seq 400); do
    curl -s -o /dev/null -m 2 -w "%{http_code}\n" frete
    sleep 0.05
  done' > respostas.txt &

sleep 5
kubectl label namespace default istio.io/dataplane-mode=ambient
sleep 8
kubectl label namespace default istio.io/dataplane-mode-
wait
sort respostas.txt | uniq -c
```

```text saída
namespace/default labeled
namespace/default unlabeled
      3 000
    397 200
```

Um **000** é uma chamada que ficou sem resposta. Repetimos o teste, e a cada vez foram umas poucas em 400, sempre no **instante da troca**, quando as portas do pod mudam de dono.

> [!sim] Pequeno não é zero
>
> Nenhum programa reiniciou, mas uma chamada azarada pode falhar. Faça a troca em horário calmo e tenha nova tentativa em quem chama. Ligações longas, abertas antes da troca (um banco de dados, um WebSocket), merecem atenção: algumas são cortadas, e as outras ficam fora do mesh até serem reabertas.

## Confira

```bash
kubectl label namespace default istio.io/dataplane-mode=ambient
istioctl ztunnel-config workloads | grep -E 'NAMESPACE|^default' | cut -c1-140
kubectl get pods
```

```text saída
namespace/default labeled
NAMESPACE          POD NAME                                          ADDRESS       NODE                      WAYPOINT PROTOCOL
default            frete-v1-58f9b5b999-nt5n8                         10.244.0.115  mesh-control-plane        None     HBONE
default            frete-v2-6fdfc68c8f-jgjmw                         10.244.0.116  mesh-control-plane        None     HBONE
default            kubernetes                                        192.168.240.2                           None     TCP
default            pedidos-764566cbc-lxnjb                           10.244.0.117  mesh-control-plane        None     HBONE
default            site-79977674f5-rqd5d                             10.244.0.114  mesh-control-plane        None     HBONE

NAME                        READY   STATUS    RESTARTS   AGE
frete-v1-58f9b5b999-nt5n8   1/1     Running   0          56s
frete-v2-6fdfc68c8f-jgjmw   1/1     Running   0          56s
pedidos-764566cbc-lxnjb     1/1     Running   0          56s
site-79977674f5-rqd5d       1/1     Running   0          56s
```

**HBONE** na coluna PROTOCOL é o sinal. E a coluna RESTARTS continua em zero.

## Exceções

| Onde | Etiqueta | Resultado |
| --- | --- | --- |
| Namespace | `istio.io/dataplane-mode=ambient` | Todos entram |
| Pod, dentro dele | `istio.io/dataplane-mode=none` | Este fica de fora |
| Pod, em namespace sem etiqueta | `istio.io/dataplane-mode=ambient` | Só este entra |

```ramos
O pod continua com TCP em vez de HBONE
Tem sidecar -> O sidecar ganha: tire a injeção e recrie o pod
Usa hostNetwork -> Não tem como entrar
O agente CNI não roda naquela máquina -> Conserte o DaemonSet
Está com a etiqueta none -> Foi escolha de alguém
```

> [!nao] Escrever a etiqueta com o valor errado
>
> `istio.io/dataplane-mode=enabled` é aceito pelo Kubernetes e ignorado pelo Istio, em silêncio. Os valores são `ambient` e `none`.

> [!atencao] Abra a válvula do andar
>
> Uma etiqueta liga sem reiniciar, e tirá-la desliga. Confira o HBONE e cuide das ligações longas que já estavam abertas.
