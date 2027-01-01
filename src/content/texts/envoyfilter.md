> [!definicao]
>
> O istiod traduz as suas regras para a língua do Envoy. O **EnvoyFilter** é uma tesoura e uma cola sobre essa tradução pronta: "ache este pedaço e **acrescente**, **troque** ou **remova** isto". Você passa a falar direto com o Envoy, e as proteções do Istio ficam para trás.

> [!analogia] O remendo na partitura
>
> A orquestra toca pela partitura impressa. Alguém cola um **papelzinho** em cima do compasso 40, com notas diferentes. Funciona no concerto de hoje. Na **edição seguinte**, o compasso 40 virou o 43, e o papelzinho está tapando a música errada. Ninguém avisa: só soa estranho.

```animacao
remendo-na-partitura-istio
```

## Um caso real: comprimir as respostas

O Envoy sabe comprimir com gzip, e o Istio não tem uma opção para ligar isso. É o tipo de caso para o EnvoyFilter:

```yaml comprime.yaml
# POR QUÊ: o serviço pedidos devolve páginas grandes e não comprime.
# QUANDO SAI: assim que o próprio serviço passar a comprimir.
apiVersion: networking.istio.io/v1alpha3
kind: EnvoyFilter
metadata: { name: comprime }
spec:
  workloadSelector: { labels: { app: pedidos } }
  configPatches:
    - applyTo: HTTP_FILTER
      match:
        context: SIDECAR_INBOUND
        listener:
          filterChain:
            filter:
              name: envoy.filters.network.http_connection_manager
              subFilter: { name: envoy.filters.http.router }
      patch:
        operation: INSERT_BEFORE      # antes do filtro que encaminha
        value:
          name: envoy.filters.http.compressor
          typed_config:
            "@type": type.googleapis.com/envoy.extensions.filters.http.compressor.v3.Compressor
            compressor_library:
              name: gzip
              typed_config:
                "@type": type.googleapis.com/envoy.extensions.compression.gzip.compressor.v3.Gzip
```

```bash tamanho.sh
kubectl exec deploy/site -- curl -s -o /dev/null -H 'accept-encoding: gzip' \
  -w '%{size_download} bytes, codificação: %header{content-encoding}\n' pedidos/html
```

```bash
bash tamanho.sh
kubectl apply -f comprime.yaml
bash tamanho.sh
```

```text saída
3742 bytes, codificação: 
Warning: EnvoyFilter exposes internal implementation details that may change at any time. Prefer 
other APIs if possible, and exercise extreme caution, especially around upgrades.
envoyfilter.networking.istio.io/comprime created
1915 bytes, codificação: gzip
```

Leia o `match` como um endereço: na **entrada** do sidecar, no filtro que cuida de HTTP, ache o `router`. E o `patch` como a ordem: ponha isto **antes** dele.

## O erro que ninguém conta

Troque uma letra no nome do filtro procurado, aplique e veja:

```bash
sed 's/filters.http.router/filters.http.roteador/' comprime.yaml > errado.yaml
kubectl apply -f errado.yaml
bash tamanho.sh
istioctl analyze
```

```text saída
envoyfilter.networking.istio.io/comprime configured
1915 bytes, codificação: gzip
Warning [IST0133] (EnvoyFilter default/comprime) Schema validation warning: EnvoyFilter exposes 
internal implementation details that may change at any time. Prefer other APIs if possible, and 
exercise extreme caution, especially around upgrades.
Warning [IST0151] (EnvoyFilter default/comprime) This EnvoyFilter does not have a priority and has 
a relative patch operation set which can cause the EnvoyFilter not to be applied. Using the 
INSERT_FIRST of ADD option or setting the priority may help in ensuring the EnvoyFilter is applied 
correctly.
```

O Kubernetes aceitou, e a compressão **sumiu**: a resposta voltou ao tamanho de antes. O `analyze` deu dois avisos que valem para quase todo EnvoyFilter, e nenhum deles diz que o filtro `roteador` não existe. Sem medir, você acharia que está tudo certo.

Para saber se o remendo entrou, pergunte ao proxy, e não ao Kubernetes:

```bash
istioctl proxy-config listeners deploy/pedidos --port 15006 -o json | grep -c compressor
```

## As partes que dá para mudar

| `applyTo` | O que é |
| --- | --- |
| `LISTENER` | A porta em que o proxy escuta |
| `NETWORK_FILTER` | Um filtro da conexão, antes do HTTP |
| `HTTP_FILTER` | Um filtro do pedido HTTP |
| `HTTP_ROUTE`, `VIRTUAL_HOST` | Uma rota ou um grupo delas |
| `CLUSTER` | Como falar com um destino |
| `BOOTSTRAP` | O que o proxy lê ao nascer: exige reiniciar o pod |

## Antes de cada troca de versão

**O cuidado que ele exige**

```fluxo
Liste todos: kubectl get envoyfilter -A
Para cada um, procure se a versão nova já tem API para aquilo
Teste os que sobraram em um cluster de ensaio, medindo o efeito
Só então atualize a produção
```

```ramos
Preciso mesmo dele?
Limite de pedidos por pod -> Ainda sim: veja o artigo do limite local
Cabeçalho com condição -> Não: use Lua com o TrafficExtension
Regra de acesso -> Não: use AuthorizationPolicy
Uso o modo ambient com waypoint -> Não funciona: procure outro caminho
```

O [limite de pedidos local](/conceitos/limite-de-pedidos-local-no-istio) é um exemplo clássico e bem documentado de uso aceitável.

> [!nao] Cuidado com o tamanho do alvo
>
> Um EnvoyFilter no namespace `istio-system`, sem `workloadSelector`, atinge **todos** os proxies do mesh de uma vez. Um remendo errado ali derruba tudo junto. Sempre escolha o alvo pelo rótulo.

> [!atencao] Papelzinho colado na partitura
>
> O EnvoyFilter alcança o que nenhuma API alcança, e cobra em cada troca de versão. Alvo pequeno, motivo escrito, efeito medido e data para sair.
