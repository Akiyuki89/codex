> [!analogia]
>
> Uma lâmpada apagada é a lâmpada. **O andar inteiro** apagado é o disjuntor. Não adianta trocar lâmpada por lâmpada.

```ramos
O que falha junto?
Um pod só: a aplicação
Tudo em uma máquina: o node
Todos os nomes, e o IP funciona: o DNS
Nada novo sobe, o que está no ar continua: o control plane
Pods não conversam entre máquinas: a rede (CNI)
```

## Node NotReady

```bash
kubectl describe node NODE | grep -A10 Conditions
kubectl get pods -n kube-system -o wide --field-selector spec.nodeName=NODE
# na máquina
systemctl status kubelet containerd
journalctl -u kubelet --since "15 min ago" --no-pager | tail -50
df -h; free -m
```

Os suspeitos: disco cheio, kubelet parado, rede cortada, certificado vencido.

Depois de cerca de 50 segundos sem notícia, ela é marcada como fora. Os pods são refeitos em outro lugar cerca de **5 minutos** depois.

## API que não responde

```bash
kubectl get --raw='/readyz?verbose'
```

Olhe nesta ordem: **etcd** (disco lento ou sem quórum), **certificados** (`kubeadm certs check-expiration`) e **webhooks** que não respondem.

## DNS

```bash
kubectl get pods -n kube-system -l k8s-app=kube-dns
kubectl logs -n kube-system -l k8s-app=kube-dns --tail=30
```

> [!dominio]
>
> Sem control plane, **nada muda, e quase nada cai**. Respire: o site continua no ar enquanto você conserta.

> [!nao] Reiniciar tudo de uma vez
>
> Três control planes reiniciados juntos perdem o quórum do etcd. Um de cada vez, conferindo entre um e outro.
