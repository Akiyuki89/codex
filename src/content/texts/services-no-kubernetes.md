> [!analogia] O chefe de naipe
>
> Você não decora o nome de cada violinista. Chama "violinos!", e o chefe passa para alguém que esteja livre. Músicos entram e saem, e o chamado é sempre o mesmo.

```animacao
service-acha-os-pods
```

```yaml
apiVersion: v1
kind: Service
metadata:
  name: api
  namespace: loja
spec:
  selector:
    app: api            # todos os pods com esta etiqueta
  ports:
    - name: http
      port: 80          # quem chama usa esta
      targetPort: 3000  # a aplicação escuta nesta
```

De outro pod do mesmo namespace: `http://api`. De outro namespace: `http://api.loja`.

## port, targetPort e nodePort

```fluxo
Cliente chama api:80 (port)
O node troca o endereço pelo de um pod
O pod recebe na 3000 (targetPort)
```

Use o **nome** da porta do container em `targetPort`, como `http`. Se ela mudar, o Service continua certo.

> [!dominio]
>
> O Service não é um programa rodando. É uma **regra** em cada máquina. Por isso não aparece como pod, não tem log e não cai.

> [!atencao] Uma conexão longa fica em um pod só
>
> O sorteio acontece quando a conexão **abre**. gRPC e HTTP/2 abrem uma e mandam tudo por ela. Você sobe mais 5 pods, e eles ficam parados. A saída é balancear no cliente, ou em um proxy que entenda HTTP/2.

> [!nao] Achar que ele protege
>
> O Service não pede senha nem criptografa. Todo pod do cluster pode chamar.
