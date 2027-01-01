> [!definicao]
>
> O **describe** responde "o que o Istio está fazendo com este pod?" em uma tela. O **bug-report** responde "o que mando para alguém me ajudar?" com um arquivo compactado.

> [!analogia] O resumo do médico e a mala de exames
>
> Para a família, o médico diz em três frases: pressão alta, dois remédios, volte em um mês. Para o **especialista de outra cidade**, vai a mala: exames, radiografias, histórico. Ninguém manda a mala para a família, nem as três frases para o especialista.

```animacao
resumo-e-mala-de-exames-istio
```

## Describe em um pod

O `frete` tem uma divisão 90/10, mTLS estrito e uma lista de permissão, escritos por pessoas diferentes em arquivos diferentes. Quem chega agora vê tudo junto:

```bash
POD=$(kubectl get pod -l app=frete,version=v2 -o jsonpath='{.items[0].metadata.name}')
istioctl experimental describe pod $POD
```

```text saída
Pod: frete-v2-6fdfc68c8f-ccdpf
   Pod Revision: default
   Pod does not expose ports
--------------------
Service: frete
   Port: http 80/HTTP targets pod port 5678
DestinationRule: frete for "frete"
   Matching subsets: v2
      (Non-matching subsets v1)
   Policies: load balancer
VirtualService: frete
   Route to host "frete" subset "v2" with weight 10%
RBAC policies: ns[default]-policy[frete]-rule[0]
--------------------
Effective PeerAuthentication:
   Workload mTLS mode: STRICT
Applied PeerAuthentication:
   default.default
Skipping Gateway information (no ingress gateway pods)
```

Em poucas linhas: que porta, que DestinationRule e subset, que peso na rota, que modo de mTLS e que política de acesso. Sem ele, seriam cinco `kubectl get` e um tanto de memória.

## Os avisos

Ele também aponta o que atrapalha. Um pod sem a etiqueta `version`, com a porta mal declarada:

```bash
kubectl create deployment torto --image=hashicorp/http-echo:1.0 --port=5678
kubectl expose deployment torto --port=80 --target-port=9999
istioctl experimental describe service torto
```

```text saída
Service: torto
   Port:  80/auto-detect targets pod port 9999
Skipping Gateway information (no ingress gateway pods)
```

```ramos
Describe ou proxy-config?
"O que está valendo aqui?" -> describe: rápido, em frases
"Por que ESTE pedido foi para lá?" -> proxy-config: a peça exata
"O arquivo tem erro?" -> analyze
```

## O pacote para pedir ajuda

```bash
istioctl bug-report --include default --duration 10m --dry-run
```

O `--dry-run` só lista o que ele faria. Sem essa opção, ele junta registros do istiod e dos proxies, configurações de cada Envoy, eventos e regras, e grava `bug-report.tar.gz`. Rodamos com um filtro estreito:

```bash
istioctl bug-report --include 'default//site*' --duration 10m
tar tzf bug-report.tar.gz | cut -d/ -f2-3 | sort | uniq -c
```

```text o que há dentro
      1 analyze/allNamespaces
      1 bug-report.log
      1 cluster/cluster-context
      1 cluster/crs
      1 cluster/k8s-cluster-resources
      1 cluster/k8s-resources
      1 cluster/kubectl-version
      1 cluster/nodes
      1 cluster/pods
      1 cni/istio-cni-node-xdd5s
      9 proxies/default
      1 versions
```

## Antes de enviar

O pacote **não** leva o conteúdo dos Secrets, a menos que você peça com `--full-secrets`. Mesmo assim ele leva muita coisa da sua casa:

- nomes de serviços, domínios e endereços internos;
- variáveis de ambiente que apareçam nas definições dos pods;
- linhas de log, com o que o seu programa escreveu nelas.

**Pedir ajuda sem se expor**

```fluxo
Filtre com --include e --duration
Abra o pacote e procure senhas, tokens e nomes de clientes
Mande por um canal privado, ou só os arquivos necessários
Em um fórum público, escreva um exemplo pequeno que repete o defeito
```

> [!nao] Anexar o bug-report inteiro em uma página pública
>
> Uma *issue* aberta fica no ar para sempre e é indexada por buscadores. O projeto Istio tem um canal privado para falhas de segurança. Para o resto, mande o mínimo.

> [!atencao] Três frases ou a mala
>
> `describe` para entender um pod em um minuto. `bug-report` para quem vai investigar de longe, filtrado e lido por você antes de sair.
