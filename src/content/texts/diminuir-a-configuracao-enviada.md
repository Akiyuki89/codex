> [!definicao]
>
> Por padrão, o istiod envia a **todo** proxy a lista de **todos** os serviços do mesh. Diminuir a configuração é mandar a cada um só o que ele usa. Isso poupa memória nos proxies, CPU no istiod e tempo de entrega.

> [!analogia] O país inteiro na gaveta
>
> Entregar a lista telefônica **do país** em cada casa pesa no caminhão, na mesa e na atualização: mudou um número no Acre, reimprime para todo mundo. A lista **do bairro** cabe na gaveta, e só muda quando alguém do bairro se muda.

```animacao
lista-do-bairro-istio
```

## Quanto pesa

Para ver o efeito, o cluster ganhou um namespace `vizinhos` com 200 serviços que ninguém aqui usa:

```bash peso.sh
p() { kubectl exec deploy/site -c istio-proxy -- pilot-agent request GET "$1" 2>/dev/null; }
echo "destinos:     $(istioctl proxy-config clusters deploy/site -o json | jq length)"
echo "configuração: $(( $(p config_dump | wc -c) / 1024 )) KB"
echo "memória:      $(p memory | jq '.allocated | tonumber / 1048576 | round') MB"
```

```bash
bash peso.sh
```

```text saída
destinos:     424
configuração: 2828 KB
memória:      34 MB
```

O `site` só fala com `frete` e `pedidos`. Todo o resto é peso.

## 1. O recurso Sidecar

O consumidor declara com quem fala. É o que mais rende:

```yaml bairro.yaml
apiVersion: networking.istio.io/v1
kind: Sidecar
metadata: { name: default, namespace: default }
spec:
  egress:
    - hosts: ["./*", "istio-system/*"] # o meu namespace e o do Istio
```

```bash
kubectl apply -f bairro.yaml
bash peso.sh
```

```text saída
sidecar.networking.istio.io/default created
destinos:     22
configuração: 317 KB
memória:      8 MB
```

Seis linhas de arquivo, e o mapa encolheu para cerca de **um nono** do tamanho. A memória do proxy caiu junto, para menos de um terço. Multiplique pelo número de pods do cluster: é assim que se economizam gigabytes sem mexer em programa nenhum.

## 2. exportTo: o dono esconde

Aqui quem decide é o **dono do serviço**. Uma etiqueta no Service, e só o próprio namespace o vê:

```yaml trecho
apiVersion: v1
kind: Service
metadata:
  name: servico-1
  annotations: { networking.istio.io/exportTo: "." } # "*" todos, "~" ninguém
```

O mesmo campo existe em VirtualService, DestinationRule e ServiceEntry. E o mesh inteiro pode ter outro padrão, com `defaultServiceExportTo`.

## 3. discoverySelectors: nem olhe

O istiod ignora namespaces inteiros, como os de ferramentas de CI:

```yaml trecho
spec:
  meshConfig:
    discoverySelectors:
      - matchLabels: { istio-discovery: enabled }
```

Isto alivia o **istiod**: ele nem guarda o que não casa. Os outros dois aliviam sobretudo os **proxies**.

## Qual usar

```ramos
O que descreve o seu caso?
Cada equipe sabe do que depende -> Sidecar por namespace
Um serviço interno que ninguém de fora deve ver -> exportTo
Metade do cluster nem está no mesh -> discoverySelectors
Ambient -> Nada disso para os pods: o ztunnel já recebe só o essencial
```

| | Quem escreve | Alivia |
| --- | --- | --- |
| Sidecar | Quem consome | Proxies e envio |
| exportTo | Quem oferece | Proxies e envio |
| discoverySelectors | Quem opera o mesh | istiod, proxies e envio |

**Adotar sem quebrar**

```fluxo
Liste com quem cada namespace fala, pelo Kiali ou pelas métricas
Escreva o Sidecar do namespace menor
Deixe um dia, e procure 502 e BlackHoleCluster nos registros
Repita nos outros
```

> [!nao] Esquecer um destino
>
> Com o `Sidecar` no lugar, o serviço que ficou fora da lista vira um **desconhecido**. A chamada até passa, se a saída é livre, e perde mTLS, rota e métrica sem avisar. Confira com `istioctl proxy-config clusters`.

> [!atencao] A lista do bairro
>
> Um `Sidecar` por namespace costuma ser a mudança de melhor retorno em um mesh grande. Quem consome diz o que usa, e o resto deixa de viajar.
