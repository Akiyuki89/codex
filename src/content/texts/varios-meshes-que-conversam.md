> [!definicao]
>
> Pôr dois clusters **no mesmo mesh** quer dizer: mesmos nomes, mesma raiz, tudo visível. Às vezes isso é intimidade demais. Com **meshes separados**, cada um tem administração própria, e um serviço só atravessa se alguém o **publicar** de um lado e **registrar** do outro.

> [!analogia] O muro entre dois vizinhos
>
> Você pode derrubar o muro e virar **um quintal só**: as crianças, os cachorros e as visitas passam. Ou pode deixar o muro e abrir um **portãozinho**, com tranca dos dois lados. Passa quem foi combinado. Se um dia a amizade esfriar, basta **fechar o portão**, e ninguém precisa construir muro às pressas.

```animacao
portao-no-muro-istio
```

## Um mesh ou dois?

| | Um mesh, vários clusters | Meshes separados |
| --- | --- | --- |
| O que é visível | Tudo, até você esconder | Nada, até você publicar |
| Raiz de certificados | A mesma | Uma para cada |
| Nome igual nos dois | É o mesmo serviço | São serviços diferentes |
| Quem administra | Um time | Um time de cada lado |
| Falha entre regiões | Automática | Você escreve |
| Trabalho por serviço | Quase nenhum | Publicar e registrar |

```ramos
Quem está do outro lado?
O mesmo time, em outra região -> Um mesh só
Outro time da empresa, com regras próprias -> Dois meshes
Uma empresa que você comprou -> Dois meshes, talvez para sempre
Dados de cartão, com auditoria separada -> Dois meshes
Outra empresa qualquer -> Nem mesh: uma API pública com contrato
```

## As duas metades

O time do cluster **dois** publica o `frete` na entrada dele, com um nome combinado:

```yaml publica.yaml
# aplicado do lado dois
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata: { name: parceiros, namespace: vizinho }
spec:
  gatewayClassName: istio
  listeners:
    - name: http
      port: 80
      protocol: HTTP
      hostname: frete.dois.exemplo.com.br
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: frete-para-parceiros, namespace: vizinho }
spec:
  parentRefs: [{ name: parceiros }]
  hostnames: [frete.dois.exemplo.com.br]
  rules:
    - matches: [{ method: GET, path: { type: PathPrefix, value: /cotacao } }]
      backendRefs: [{ name: frete, port: 80 }]
```

Só `GET` em `/cotacao`. O resto do `frete` não existe para quem está de fora.

O time do cluster **um** registra esse nome no mesh dele:

```yaml registra.yaml
# aplicado do lado um
apiVersion: networking.istio.io/v1
kind: ServiceEntry
metadata: { name: frete-do-dois, namespace: loja }
spec:
  hosts: [frete.dois.exemplo.com.br]
  addresses: [240.0.0.10]             # um número que só vale dentro do mesh
  location: MESH_EXTERNAL
  resolution: STATIC
  ports: [{ number: 80, name: http, protocol: HTTP }]
  endpoints: [{ address: IP-DA-ENTRADA-DO-DOIS }]
```

O laboratório tem um cluster só. Quem faz o papel do lado dois é o namespace `vizinho`, sem sidecar e alcançado **apenas** pela entrada dele. Entre dois clusters, os arquivos são os mesmos, com um `--context` em cada `apply`.

```bash chama.sh
c() { kubectl exec -n loja deploy/site -- \
  curl -s -w ' [%{http_code}]\n' --resolve frete.dois.exemplo.com.br:80:240.0.0.10 "$@"; }
c http://frete.dois.exemplo.com.br/cotacao
c http://frete.dois.exemplo.com.br/admin
c -X DELETE http://frete.dois.exemplo.com.br/cotacao
```

```bash
kubectl apply -f publica.yaml
kubectl apply -f registra.yaml
bash chama.sh
```

```text saída
serviceentry.networking.istio.io/frete-do-dois created
frete do cluster dois
 [200]
 [404]
 [404]
```

O portão responde pelo que foi combinado, e por mais nada. Entre dois meshes de verdade, as raízes de certificado podem ser **diferentes**: cada mesh termina na sua borda, e uma não precisa confiar na outra.

O exemplo usa HTTP para caber na tela. De verdade, a ligação entre as bordas leva cifra: [HTTPS na entrada](/conceitos/https-no-gateway-do-istio) de lá, [cifra na saída](/conceitos/tls-na-saida-do-istio) daqui, e certificado dos dois lados se a rede não é sua.

## A identidade para na fronteira

Dentro do cluster dois, quem chama o `frete` é o **gateway**, e não o `site` do cluster um. O nome original não atravessa. Se o outro lado precisa saber quem pediu, há dois caminhos:

- certificado de cliente na conexão entre as bordas: identifica a **empresa ou o mesh**;
- um token assinado no pedido: identifica o **programa ou a pessoa**.

Existe um terceiro, em que os dois meshes aceitam a raiz um do outro, com [trust domains](/conceitos/trust-domain) diferentes. É mais próximo, e pede confiança maior.

## O contrato

**Antes de abrir o portão**

```fluxo
Combinem o nome, os caminhos e os métodos
Combinem limite de pedidos e prazo de resposta
Um publica, o outro registra
Cada lado mede o seu, com o mesmo nome de painel
Avisem um mês antes de mudar qualquer item
```

> [!nao] Não use o mesmo nome curto
>
> Se os dois lados chamam o serviço de `frete`, um dia alguém lê "o frete caiu" e abre o painel errado. Um domínio próprio para cada mesh, como `frete.dois.exemplo.com.br`, evita a confusão na conversa e no log.

> [!atencao] Um portão, com tranca dos dois lados
>
> Mesh único para quem divide tudo; meshes separados para quem divide o combinado. Um lado publica, o outro registra, e a identidade termina na borda.
