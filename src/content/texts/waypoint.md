> [!definicao]
>
> O **waypoint** é o proxy de **camada 7** do modo ambient: um Envoy em um pod próprio. O ztunnel leva até ele o tráfego de um serviço, ele lê o HTTP, aplica as regras e entrega.

> [!analogia] A recepção do andar
>
> Todo mundo passa pelo vigia. Só quem vai ao andar da diretoria passa também pela **recepção**: ela pergunta o assunto, confere a agenda e encaminha à sala certa. Os outros andares não pagam por recepcionista.

```animacao
recepcao-do-andar-istio
```

## De que lado ele fica

No sidecar, há proxy nos **dois** lados. Aqui, o waypoint é do **destino**: o do namespace do frete cuida de quem chama o frete, venha de onde vier.

**site chama frete, que tem waypoint**

```fluxo
O ztunnel do site vê que frete tem waypoint
Leva o pedido até ele, pelo túnel
O waypoint lê, aplica rota, prazo e permissão
Leva à cópia escolhida, por outro túnel
O ztunnel de lá entrega
```

Uma consequência: a regra mora com **quem é dono do serviço**. Quem chama não precisa ter nada.

## Preciso de um?

```ramos
O que eu quero fazer neste serviço?
Cifrar e permitir por serviço de origem -> Não precisa
Permitir só GET, ou só /publico -> Precisa
Dividir 90 e 10 entre versões -> Precisa
Prazo, nova tentativa, falha ensaiada -> Precisa
Ver códigos de erro e tempo por serviço -> Precisa
Conferir o JWT da pessoa -> Precisa
```

## Quantos?

| Escolha | Quando |
| --- | --- |
| Um por **namespace** | O comum: uma equipe, um limite de confiança |
| Um por **serviço** | Um serviço muito movimentado ou muito sensível |
| Um para **vários namespaces** | Economia, quando são todos da mesma equipe |

Um waypoint por namespace isola: a configuração ruim de uma equipe não atinge a outra. Compare com um sidecar por pod, e a conta costuma cair muito.

## Ele é um Gateway

Por baixo, o waypoint é descrito com a Gateway API, na classe `istio-waypoint`:

```bash
istioctl waypoint generate --for service -n default
```

```text saída
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  labels:
    istio.io/waypoint-for: service
  name: waypoint
  namespace: default
spec:
  gatewayClassName: istio-waypoint
  listeners:
  - name: mesh
    port: 15008
    protocol: HBONE
```

A porta 15008 é a do túnel do ambient, e `waypoint-for: service` diz que ele cuida do tráfego endereçado a **serviços**. O [próximo passo](/conceitos/criar-um-waypoint) é criá-lo.

## Custo de caminho

São dois saltos a mais do que sem ele. Em troca, há **uma** leitura de HTTP, e não duas como no sidecar. O módulo de desempenho [mede os dois](/conceitos/quanto-o-mesh-acrescenta-de-tempo).

> [!nao] Criar o waypoint e esperar que ele comece a agir
>
> Ele nasce sem ninguém. É preciso dizer que namespace ou serviço passa por ele, com a etiqueta `istio.io/use-waypoint`. Sem isso, fica parado, gastando memória.

> [!atencao] Recepção só onde precisa
>
> Um Envoy à parte, na frente do destino, um por namespace na maioria dos casos. Sem regra de HTTP, não crie nenhum.
