> [!analogia] Móvel sob medida
>
> O gerenciado (EKS, GKE, AKS) é apartamento com condomínio. O `kubeadm` é **construir a casa**: você escolhe tudo, e também troca o telhado.

```fluxo
Prepare as máquinas: containerd, kubelet, kubeadm
kubeadm init no primeiro control plane
Instale o CNI
kubeadm join nos outros
```

## Preparar cada máquina

- Linux com 2 CPUs e 2 GB, no mínimo.
- `containerd` com `SystemdCgroup = true`.
- Encaminhamento de IP ligado: `net.ipv4.ip_forward = 1`.
- Swap desligada, ou configurada de propósito.
- Nome e MAC únicos. Máquina clonada costuma repetir.

## O primeiro

```bash
kubeadm init \
  --control-plane-endpoint "k8s.interno.exemplo.com:6443" \
  --pod-network-cidr 10.244.0.0/16 \
  --upload-certs
```

`--control-plane-endpoint` aponta para o **balanceador**, mesmo com um só no começo. Sem ele, depois não dá para acrescentar outros.

## Os outros

```bash
kubeadm token create --print-join-command     # gera a linha para as máquinas
kubeadm join k8s.interno.exemplo.com:6443 --token TOKEN \
  --discovery-token-ca-cert-hash sha256:HASH
```

> [!atencao] Certificados valem um ano
>
> Um upgrade renova. Sem upgrade, eles vencem e o cluster **para de aceitar comandos**, no aniversário. Confira: `kubeadm certs check-expiration`.

> [!nao] "É só um cluster, a gente mantém"
>
> Com backup do etcd, versão nova a cada 4 meses, balanceador, disco e rede, é o trabalho de **alguém**. Sem essa pessoa, prefira o gerenciado, ou o [K3s](/conceitos/outros-kubernetes).
