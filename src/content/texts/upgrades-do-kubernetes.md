> [!analogia] A revisão do carro
>
> A cada 10 mil quilômetros, é uma hora de oficina. Deixou para fazer tudo depois de 100 mil? Agora são **três dias**, e ninguém sabe se liga.

```animacao
um-degrau-por-vez
```

## A ordem

```fluxo
Procure APIs removidas
Atualize os complementos: CNI, CoreDNS, controllers
Control plane, uma versão
Máquinas, uma de cada vez
Confira, e repita para a próxima
```

O kubelet pode ficar até **três versões menores atrás** do API server, e nunca à frente. Isso dá tempo para trocar as máquinas com calma.

## O que vai quebrar?

```bash
kubectl get --raw /metrics | grep apiserver_requested_deprecated_apis
pluto detect-files -d k8s/
pluto detect-helm -o wide
```

A primeira linha mostra quem **ainda chama** uma API antiga no cluster de verdade.

## Com kubeadm

```bash
kubeadm upgrade plan
kubeadm upgrade apply v1.38.0           # no primeiro control plane
kubeadm upgrade node                    # nos outros
kubectl drain NODE --ignore-daemonsets --delete-emptydir-data
# na máquina: atualize kubelet e kubectl, e reinicie o kubelet
kubectl uncordon NODE
```

## Antes, sempre

- [ ] Backup do etcd, ou do que existe no cluster.
- [ ] As notas da versão, na parte de mudanças que exigem ação.
- [ ] Um cluster de teste já atualizado.
- [ ] PDBs que permitem ao menos uma saída.
- [ ] Os controllers são compatíveis com a versão nova?

> [!sim] Trocar em vez de atualizar
>
> Máquina nova com a versão nova, esvazia a antiga e apaga. Mais limpo do que atualizar no lugar. Para o cluster inteiro, dá para fazer o mesmo: um cluster novo, e o tráfego muda.
