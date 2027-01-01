> [!definicao]
>
> Uma chamada de `site` para `pedidos` passa por **dois proxies**. O do lado do **cliente** decide para onde ir. O do lado do **servidor** decide se deixa entrar.

> [!analogia] A encomenda entre dois condomínios
>
> O porteiro da saída **escolhe a rota**, lacra e anota a hora. O porteiro da chegada **confere o lacre e o remetente**, vê se é bem-vindo e entrega no apartamento. Se algo sumir, você compara os **dois cadernos**.

```animacao
dois-cadernos-de-portaria-istio
```

## Os nove passos

**site chama pedidos**

```fluxo
O site pergunta ao DNS quem é pedidos e recebe o endereço fixo do Service
Abre a ligação, e o Linux do pod a entrega ao proxy, na porta 15001
O proxy lê o caminho e procura a rota
Escolhe uma cópia pronta
Cifra, com o documento do site, e envia ao endereço do pod
Do outro lado, o Linux entrega ao proxy de pedidos, na porta 15006
Esse proxy confere o documento e as permissões
Abre e entrega ao programa, pela rede interna do pod
A resposta volta pelo mesmo caminho, e os dois anotam
```

Repare no passo 5: o proxy fala **direto com o pod**. O endereço do Service serviu só para saber quem se queria chamar.

## Leia os dois cadernos

Por padrão, os proxies não escrevem cada pedido. Ligue para este namespace:

```yaml caderno.yaml
apiVersion: telemetry.istio.io/v1
kind: Telemetry
metadata: { name: caderno }
spec:
  accessLogging:
    - providers: [{ name: envoy }]
```

```bash
kubectl apply -f caderno.yaml
kubectl exec deploy/site -- curl -s -o /dev/null pedidos/status/201
```

O caderno de quem **chamou**:

```bash
kubectl logs deploy/site -c istio-proxy | grep status/201
```

```text saída
[2026-12-31T18:35:25.289Z] "GET /status/201 HTTP/1.1" 201 - via_upstream - "-" 0 0 4 3 "-" "curl/8.16.0" 
"74587d17-e5bd-4711-8751-7093df889835" "pedidos" "10.244.0.130:8080" 
outbound|80||pedidos.default.svc.cluster.local 10.244.0.127:59760 10.96.12.6:80 10.244.0.127:45976 - default
```

E o de quem **atendeu**:

```bash
kubectl logs deploy/pedidos -c istio-proxy | grep status/201
```

```text saída
[2026-12-31T18:35:25.291Z] "GET /status/201 HTTP/1.1" 201 - via_upstream - "-" 0 0 0 0 "-" "curl/8.16.0" 
"74587d17-e5bd-4711-8751-7093df889835" "pedidos" "10.244.0.130:8080" inbound|8080|| 127.0.0.6:47438 
10.244.0.130:8080 10.244.0.127:59760 outbound_.80_._.pedidos.default.svc.cluster.local default
```

## O que comparar

| Pedaço da linha | Diz |
| --- | --- |
| `201` | O código da resposta |
| `-` ou letras logo depois do código | O motivo, quando o proxy interferiu |
| Dois números seguidos perto do meio | Tempo total e tempo só do destino, em ms |
| Um código comprido com traços | O número do pedido: **igual** nos dois cadernos |
| `outbound|80||pedidos...` | De qual lado é o caderno: saída |
| `inbound|8080||` | Chegada |

```ramos
O pedido falhou. Quem anotou?
Nenhum dos dois -> Não passou pelo mesh, ou nem saiu do programa
Só o de quem chamou -> Falhou no caminho ou antes de sair
Os dois, com o mesmo erro -> O programa respondeu com erro
O de quem atendeu, com RBAC -> Faltou permissão
```

## No modo ambient

Os passos são os mesmos, com outros porteiros: o ztunnel da máquina no lugar de cada sidecar e, se houver, um waypoint no meio. O [módulo do ambient](/conceitos/hbone) mostra o túnel.

> [!nao] Procurar o endereço do Service nos registros do destino
>
> Quem chega em `pedidos` é o endereço do **pod** do site, e o proxy já trocou o do Service pelo do pod escolhido. O endereço fixo só existe do lado de quem chama.

> [!atencao] Dois porteiros, dois cadernos
>
> O primeiro escolhe e cifra; o segundo confere e entrega. O número do pedido é o mesmo nos dois, e comparar as linhas mostra de que lado está o problema.
