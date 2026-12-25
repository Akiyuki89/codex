```text
api . loja . svc . cluster.local
nome  namespace  tipo  domínio do cluster
```

| De onde | Chame |
| --- | --- |
| Mesmo namespace | `http://api` |
| Outro namespace | `http://api.loja` |
| Um pod de StatefulSet | `http://busca-0.busca.loja` |

> [!analogia]
>
> Dentro de casa, você grita "João!". Na rua, precisa do sobrenome. E o cartório, o **CoreDNS**, sabe o nome completo de todos.

## O preço do ndots

O pod nasce com esta regra: se o nome tem **menos de 5 pontos**, tente primeiro como se fosse interno.

```text
api.pagamentos.com
→ api.pagamentos.com.loja.svc.cluster.local   não existe
→ api.pagamentos.com.svc.cluster.local        não existe
→ api.pagamentos.com.cluster.local            não existe
→ api.pagamentos.com                          achou
```

Para quem chama muito o mundo externo, isso multiplica as consultas. Duas saídas:

- Um **ponto no fim** do endereço: `api.pagamentos.com.`
- Diminuir o `ndots` do pod:

```yaml
dnsConfig:
  options:
    - name: ndots
      value: "2"
```

> [!sim] Em cluster grande
>
> O **NodeLocal DNSCache** põe um cache em cada máquina, e o CoreDNS respira.

## Testar

```bash
kubectl run dns --rm -it --image=busybox:1.37 --restart=Never -- \
  nslookup api.loja.svc.cluster.local
kubectl logs -n kube-system -l k8s-app=kube-dns
```

> [!atencao] Tudo parou depois de uma NetworkPolicy
>
> Você bloqueou a saída e esqueceu de liberar a porta **53**. Sem DNS, nada mais funciona.
