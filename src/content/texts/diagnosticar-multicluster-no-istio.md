> [!definicao]
>
> O sintoma quase sempre é o mesmo: **só o cluster local responde**, ou metade das chamadas falha. As causas são cinco, e cada comando deste artigo descarta uma. A pergunta que divide o problema ao meio é: o proxy **conhece** os pods do outro lado?

> [!analogia] O vazamento na parede
>
> A parede está úmida. O encanador não quebra tudo. Ele fecha o registro **de um trecho** e olha: parou? O problema está antes. Não parou? Está depois. Em três ou quatro registros, ele sabe **qual cano**. Quem começa pela marreta acha o vazamento também, com a casa no chão.

```animacao
vazamento-na-parede-istio
```

## O primeiro corte

```bash
istioctl --context um proxy-config endpoints deploy/site.loja | grep '|frete'
```

Cada linha é um pod que o proxy conhece. Compare os IPs com a faixa de cada cluster.

```ramos
Quantos endereços apareceram?
Só os do cluster local -> A descoberta falhou: veja o segredo e o serviço
Os dois, e as chamadas demoram -> A rede: veja a rota e a etiqueta
Os dois, e as chamadas dão 503 -> O certificado: compare as raízes
Os dois, e só um é usado -> Pode ser de propósito: preferência por região
```

## Quebre a descoberta e veja

O defeito mais comum é o istiod não conseguir ler a API do vizinho. Dá para provocar com um cluster só: um segredo remoto que aponta para um endereço onde ninguém responde.

```bash
kubectl create secret generic istio-remote-secret-dois -n istio-system --from-file=dois=vizinho-que-nao-responde.yaml
kubectl annotate secret istio-remote-secret-dois -n istio-system networking.istio.io/cluster=dois
kubectl label secret istio-remote-secret-dois -n istio-system istio/multiCluster=true
istioctl remote-clusters
```

```text um minuto depois
NAME           SECRET                                    STATUS      ISTIOD                      REVISION
Kubernetes                                               synced      istiod-7dbb79dcbc-nms4q     default
dois           istio-system/istio-remote-secret-dois     timeout     istiod-7dbb79dcbc-nms4q     default
```

O Secret está lá, o nome aparece na lista, e a coluna de estado entrega o problema: `timeout`. O log do istiod mostra quantas vezes ele conferiu e continuou esperando:

```bash
kubectl logs -n istio-system deploy/istiod | grep -i 'cluster=dois\|192.0.2.10'
```

```text uma das linhas
info	waiting for sync...	name=cluster[dois] synced attempt=500 time=49.606841405s
```

Enquanto isso, **dentro** do cluster tudo funciona, e do lado do vizinho a lista pode estar perfeita. Por isso o teste vale **dos dois lados**.

## Um comando para cada suspeita

| Suspeita | Comando | O que esperar |
| --- | --- | --- |
| Segredo ou API do vizinho | `istioctl remote-clusters` | `synced`; `timeout` é rede até a API |
| Raiz comum | Comparar o `root-cert.pem` dos dois `cacerts` | Iguais |
| Rede entre pods | `curl` para o IP de um pod de lá, de um pod **sem** sidecar | Resposta |
| Nome do serviço | `kubectl get svc -n loja` nos dois | Mesmo nome, namespace e nome de porta |
| Etiqueta de rede | `kubectl get ns istio-system --show-labels` | Diz a verdade sobre a rota |
| Gateway leste-oeste | `kubectl get gateway -n istio-system` | Endereço preenchido e alcançável |

## A ordem que economiza tempo

**Do chão para o teto**

```fluxo
Rede: um pod alcança o outro, sem Istio no meio
Raiz: as duas são iguais
Segredo: synced dos dois lados
Serviço: existe nos dois, com o mesmo nome
Endereços: o proxy mostra os dois
Regra: alguma DestinationRule ou etiqueta escolhe um lado
```

## Os erros que enganam

- **"Só responde o local"** depois de configurar região: está certo, é a [preferência por perto](/conceitos/falha-de-regiao-no-istio);
- **"Nome não encontrado"**: o Service não existe no cluster de quem chama. O DNS do Kubernetes não atravessa;
- **"A regra não vale lá"**: cada istiod lê as regras do próprio cluster. Aplique nos dois;
- **"No ambient não junta"**: falta `istio.io/global=true` no serviço;
- **"503 logo depois de criar o cluster"**: ele nasceu sem o `cacerts`, e o istiod inventou uma raiz.

> [!nao] Guarde o retrato de quando funciona
>
> Salve a saída de `remote-clusters`, dos endereços de um serviço e das raízes em um dia bom. Na hora do problema, comparar com esse retrato é mais rápido do que lembrar como era.

> [!atencao] Feche um registro por vez
>
> Olhe os endereços: se falta um lado, é descoberta; se estão todos e falha, é rede ou certificado. E repita a partir do outro cluster.
