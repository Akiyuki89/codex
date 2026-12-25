> [!analogia] A tomada
>
> O Kubernetes não fabrica a geladeira. Ele define o **formato da tomada**. Qualquer rede, disco ou runtime que siga o formato funciona.

```ramos
kubelet, em cada máquina
CRI: roda os containers (containerd, CRI-O)
CNI: liga os pods em rede (Cilium, Calico, VPC CNI)
CSI: entrega os discos (EBS, EFS, Ceph)
```

## As siglas

- **CNCF:** a fundação que cuida do Kubernetes, do Prometheus, do Helm, do containerd e de muitos outros.
- **OCI:** o padrão das imagens. O que você constrói com o Docker roda no cluster sem mudar nada.
- **CRI, CNI e CSI:** os três encaixes do desenho acima.

> [!atencao] "O Kubernetes largou o Docker"
>
> Ele deixou de usar o **Docker Engine** para rodar containers, e passou a falar direto com o containerd. As suas **imagens** continuam funcionando.

## Uma aplicação que combina com o cluster

Vem dos [doze fatores](https://12factor.net/pt_br/). Os que mais pesam aqui:

- [ ] Configuração em variáveis, fora da imagem.
- [ ] Nada importante gravado no disco do container.
- [ ] Logs na saída padrão, e não em arquivo.
- [ ] Sobe rápido e encerra bem com `SIGTERM`.
- [ ] A mesma imagem em todos os ambientes.

> [!dominio]
>
> Infraestrutura **imutável**: ninguém entra na máquina para consertar. Troca-se por outra, certa.
