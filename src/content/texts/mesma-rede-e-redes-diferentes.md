> [!definicao]
>
> Para o Istio, dois pods estão na **mesma rede** quando um alcança o IP do outro **sem intermediário**. Se não alcança, são **redes diferentes**, e o caminho passa por um **gateway leste-oeste**: uma entrada só para o tráfego entre clusters.

> [!analogia] O rio no meio da cidade
>
> De um lado do rio, você vai a pé a qualquer casa: basta o **número da porta**. Para o outro lado, o número não basta: há uma **balsa**, e você entrega o pacote a ela com o endereço escrito. A balsa conhece as ruas de lá. Se um dia fizerem uma **ponte**, a balsa vira gasto à toa.

```animacao
balsa-no-rio-istio
```

## O teste que decide

Antes de instalar qualquer coisa, pegue o IP de um pod de lá e chame a partir daqui. Entre dois clusters, o teste é este:

```bash
ip=$(kubectl --context dois get pod -n loja -l app=frete -o jsonpath='{.items[0].status.podIP}')
kubectl --context um exec -n loja deploy/site -- curl -s -m 3 http://$ip:5678
```

O laboratório deste curso tem um cluster só. Por isso, quem faz o papel do outro lado é uma **máquina vizinha**, fora do cluster, tentando alcançar um pod. A pergunta é a mesma: há caminho até esse IP?

```bash alcanca.sh
ip=$(kubectl get pod -l app=frete,version=v1 -o jsonpath='{.items[0].status.podIP}')
echo "pod: $ip"
docker exec codex-is-vizinha wget -q -T 3 -O - http://$ip:5678 || echo "sem resposta"
```

```bash
bash alcanca.sh
```

```text sem rota
pod: 10.244.0.98
wget: download timed out
sem resposta
```

São redes diferentes. Agora uma rota, que é o que uma VPC compartilhada ou um *peering* criam na nuvem, e o mesmo teste. O `10.244.0.0/16` é a faixa dos pods, e o endereço depois de `via` é o do nó:

```bash
docker exec codex-is-vizinha ip route add 10.244.0.0/16 via $IP_DO_NO
bash alcanca.sh
```

```text com rota
pod: 10.244.0.98
frete v1
```

Mudou de resposta sem mudar nada no Istio. A rede vem primeiro. Entre dois clusters, a rota precisa existir **nos dois sentidos**.

## Compare

| | Mesma rede | Redes diferentes |
| --- | --- | --- |
| Caminho | Pod a pod | Pod, gateway de lá, pod |
| Faixas de IP dos pods | Não podem se repetir | Podem se repetir |
| Peças a mais | Rota entre as redes | Um gateway leste-oeste por cluster |
| O que o proxy enxerga de lá | Cada pod | Só o endereço do gateway |
| Tempo a mais | Só a distância | A distância e uma parada |

A quarta linha tem efeito prático. Com redes diferentes, o proxy de cá não escolhe **qual** pod de lá atende. Isso fica com o lado de lá.

## Diga ao Istio qual é a rede

O Istio não testa nada. Ele acredita na etiqueta que você põe:

```bash
kubectl --context um   label namespace istio-system topology.istio.io/network=rede1
kubectl --context dois label namespace istio-system topology.istio.io/network=rede2
```

Mesmo nome quer dizer "alcança direto". Nomes diferentes, "passe pelo gateway". Escrever `rede1` nos dois quando não há rota causa o erro mais comum do multicluster: metade das chamadas espera e falha.

## O gateway leste-oeste

É um gateway como os outros, com duas diferenças: só aceita quem tem **certificado do mesh**, e escuta em uma porta só para isso (15443 com sidecar, 15008 no ambient). Ele não abre a cifra dos programas: olha o nome do serviço escrito na apresentação da conexão e encaminha.

**Uma chamada entre redes**

```fluxo
O proxy do site escolhe o frete do cluster dois
Abre a conexão com o gateway de lá, dizendo o nome do serviço
O gateway confere o certificado e lê o nome
Entrega a um pod do frete, sem ver o conteúdo
```

Na frente dele só serve um balanceador de **camada 4**. Um de camada 7 abre a cifra, quebra o certificado do mesh, e o que aparece é `503`.

```ramos
Qual caminho seguir?
Clusters na mesma VPC, com faixas diferentes -> Mesma rede
VPCs ligadas por peering, com faixas diferentes -> Mesma rede
As faixas de IP se repetem -> Redes diferentes
Nuvens ou empresas diferentes -> Redes diferentes
```

> [!nao] Planeje as faixas de IP hoje
>
> Todo cluster criado com o padrão do instalador usa a **mesma** faixa de pods. No dia de juntar dois, a rede direta fica impossível, e não dá para trocar a faixa sem recriar o cluster. Escolha faixas diferentes desde o primeiro.

> [!atencao] Ponte ou balsa
>
> Se o pod alcança o pod, é a mesma rede, e o tráfego vai direto. Se não alcança, um gateway leste-oeste faz a travessia. A etiqueta tem de dizer a verdade.
