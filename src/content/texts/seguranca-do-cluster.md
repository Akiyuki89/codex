> [!analogia] As camadas da cebola
>
> Código, container, cluster e nuvem. Um furo em uma camada não pode atravessar as outras. Se atravessa, não eram camadas: era **enfeite**.

## Por onde entram

```ramos
O invasor
Uma falha na sua aplicação: vira comando dentro do pod
Um kubeconfig vazado: vira administrador
A API aberta para a internet: vira tentativa sem fim
Uma imagem com surpresa: já entra rodando
```

## A lista, por ordem de retorno

- [ ] A API do cluster **não** aberta para o mundo: rede privada, ou lista de IPs.
- [ ] Login de verdade para pessoas, sem kubeconfig compartilhado.
- [ ] Cluster e nodes em versão com suporte.
- [ ] `restricted` nos namespaces das aplicações.
- [ ] NetworkPolicy negando por padrão.
- [ ] `automountServiceAccountToken: false` em quem não usa a API.
- [ ] Pods sem acesso ao endereço `169.254.169.254`, os **metadados** da nuvem.
- [ ] Secrets em cofre externo.
- [ ] Imagens assinadas e varridas.
- [ ] Auditoria ligada, guardada **fora** do cluster.

## Metadados da nuvem

Esse endereço entrega as credenciais **da máquina**. Um pod que chega lá pode virar a máquina. Na AWS, use IMDSv2 com limite de saltos igual a 1, e dê identidade própria a cada pod.

## Medir

```bash
kubectl get clusterrolebindings -o json | jq -r \
  '.items[] | select(.roleRef.name=="cluster-admin") | .metadata.name'
```

O **kube-bench** compara o cluster com o CIS Benchmark. Em cluster gerenciado, parte dos itens é do provedor.

> [!dominio]
>
> Segurança não é não ser invadido. É o invasor entrar pela aplicação de cupons e **não conseguir sair dela**.
