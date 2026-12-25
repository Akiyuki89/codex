> [!analogia] As portas do hotel
>
> Hoje, todo hóspede entra em todo quarto. A NetworkPolicy instala as fechaduras: o quarto só abre para quem está **na lista**. Não existe lista de proibidos, só de permitidos.

```animacao
fechaduras-entre-pods
```

## 1. Feche tudo

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: nega-tudo
  namespace: loja
spec:
  podSelector: {}            # todos os pods do namespace
  policyTypes: [Ingress, Egress]
```

## 2. Libere o DNS

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: libera-dns
  namespace: loja
spec:
  podSelector: {}
  policyTypes: [Egress]
  egress:
    - to:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: kube-system
          podSelector:
            matchLabels:
              k8s-app: kube-dns
      ports:
        - { protocol: UDP, port: 53 }
        - { protocol: TCP, port: 53 }
```

## 3. Libere cada caminho, dos dois lados

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: banco-so-da-api
  namespace: loja
spec:
  podSelector:
    matchLabels:
      app: db
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: api
      ports:
        - port: 5432
```

A `api` também precisa de uma regra de **saída** para o `db`, porque o passo 1 fechou os dois sentidos.

> [!atencao] Um traço muda tudo
>
> `namespaceSelector` e `podSelector` no **mesmo** item quer dizer "e". Em itens separados, com um traço em cada, quer dizer "**ou**", e abre bem mais do que você queria.

## Teste os dois lados

```bash
kubectl exec deploy/api -- nc -zv -w 3 db 5432       # deve passar
kubectl exec deploy/site -- nc -zv -w 3 db 5432      # deve falhar
```

> [!nao] Esperar que ela entenda HTTP
>
> A NetworkPolicy conhece IP e porta. Regra por caminho, método ou usuário é trabalho de gateway, de service mesh ou da aplicação.
