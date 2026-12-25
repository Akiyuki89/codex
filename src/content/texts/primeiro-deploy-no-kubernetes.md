Você precisa de um [cluster local](/conceitos/cluster-local-com-kind) no ar.

## 1. Escreva a partitura

```yaml site.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: site
spec:
  replicas: 2              # duas cópias, sempre
  selector:
    matchLabels:
      app: site
  template:                # o molde de cada pod
    metadata:
      labels:
        app: site
    spec:
      containers:
        - name: nginx
          image: nginx:1.27-alpine
          ports:
            - containerPort: 80
---
apiVersion: v1
kind: Service
metadata:
  name: site
spec:
  selector:
    app: site              # procura os pods com esta etiqueta
  ports:
    - port: 80
```

## 2. Entregue ao maestro

```bash
kubectl apply -f site.yaml
kubectl get pods
```

```text
NAME                    READY   STATUS    RESTARTS   AGE
site-6d5bcbd4f9-6kv7p   1/1     Running   0          8s
site-6d5bcbd4f9-zx2lq   1/1     Running   0          8s
```

## 3. Abra no navegador

```bash
kubectl port-forward service/site 8080:80
```

Acesse `http://localhost:8080`. O túnel dura enquanto o comando estiver rodando.

## 4. Quebre

```bash
kubectl delete pod -l app=site      # apaga os dois
kubectl get pods                    # nasceram outros dois, com outros nomes
kubectl scale deployment site --replicas=5
kubectl delete -f site.yaml         # agora sim, foi tudo embora
```

> [!dominio]
>
> Para acabar com os pods, apague o **pedido** (o Deployment), e não os pods.
