> [!definicao]
>
> No **Kubernetes**, o `cloudflared` roda como um **Deployment** separado, dentro do cluster. Ele liga para a Cloudflare e entrega cada visita ao **Service** certo. Assim, você publica aplicações **sem** criar um balanceador pago na nuvem nem abrir o cluster.

> [!analogia] O malote do prédio
>
> Num prédio com vinte empresas, o correio não sobe em cada andar. Dois funcionários da portaria **buscam o malote** na agência e distribuem pelo nome na placa. Se um falta, o outro cobre. Nenhuma empresa precisa de porta para a rua.

```animacao
malote-do-predio-cloudflare
```

## As três peças

```arvore
cluster/
├── Secret/tunnel-token (guarda o token)
├── Deployment/cloudflared (duas cópias, liga para fora)
└── Service/loja (já existia, só dentro do cluster)
```

## O Secret e o Deployment

```yaml token.yaml
apiVersion: v1
kind: Secret
metadata:
  name: tunnel-token
stringData:
  token: COLE_AQUI_O_TOKEN
```

```yaml cloudflared.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: cloudflared
spec:
  replicas: 2
  selector:
    matchLabels: { app: cloudflared }
  template:
    metadata:
      labels: { app: cloudflared }
    spec:
      containers:
        - name: cloudflared
          image: cloudflare/cloudflared:2026.12.2
          args: [tunnel, --no-autoupdate, --metrics, "0.0.0.0:2000", run]
          env:
            - name: TUNNEL_TOKEN
              valueFrom:
                secretKeyRef: { name: tunnel-token, key: token }
          livenessProbe:
            httpGet: { path: /ready, port: 2000 }
            initialDelaySeconds: 10
            periodSeconds: 10
            failureThreshold: 1
```

| Trecho | Por quê |
| --- | --- |
| `replicas: 2` | Se um nó cai, o outro segura |
| `TUNNEL_TOKEN` | O programa lê o token dali |
| `--metrics 0.0.0.0:2000` | Abre a página de saúde para o Kubernetes |
| `/ready` | Só responde 200 com **conexão ativa** com a Cloudflare |

## Conferindo sem cluster

O `kubectl kustomize` monta os arquivos localmente. Se há erro de formato, ele aparece aqui:

```yaml kustomization.yaml
resources:
  - token.yaml
  - cloudflared.yaml
```

O resultado:

```text saída
kind: Secret
  name: tunnel-token
kind: Deployment
  name: cloudflared
  replicas: 2
        image: cloudflare/cloudflared:2026.12.2
```

Isso confere a escrita, e não o funcionamento: ninguém ligou para a Cloudflare.

## Apontando para o Service

No painel do túnel, a rota de `loja.exemplo.com.br` aponta para o **nome do Service**:

```text serviço da rota
http://loja.producao.svc.cluster.local:80
```

É o nome completo: serviço, *namespace* e o final fixo do cluster. Se o `cloudflared` está no mesmo *namespace*, `http://loja` basta.

## Túnel, balanceador ou Ingress?

| | LoadBalancer da nuvem | Ingress | Tunnel |
| --- | --- | --- | --- |
| IP público | Um por serviço | Um para todos | **Nenhum** |
| Custo na nuvem | Por balanceador | Um balanceador | Nada extra |
| Funciona em cluster de casa | Não | Com trabalho | Sim |
| Regras por caminho | Não | Sim | Sim, no painel |

Você pode juntar: uma única rota curinga no túnel, `*.exemplo.com.br`, apontando para o Ingress que já existe. Aí as regras continuam no cluster.

## Por que não usar escala automática

O `cloudflared` **não divide a carga** entre as cópias como um balanceador faria: cada visita entra pela cópia **mais próxima** do ponto da rede. E, quando uma cópia é removida, as conexões dela caem. Deixe um número fixo, duas ou três. Quem deve escalar é a **sua aplicação**, atrás do Service.

```ramos
A página não abre. Onde olhar?
Siga o caminho da visita
Erro 1033 -> nenhuma cópia conectada; veja os registros do cloudflared
Erro 502 -> o cloudflared não achou o Service; confira nome, namespace e porta
Pod reiniciando -> /ready falhou; a saída pela porta 7844 está liberada?
Página errada -> a rota aponta para outro Service
```

> [!nao] Secret não é cofre
>
> No Kubernetes, um Secret é só um texto em base64. Quem pode ler Secrets no *namespace* lê o token. Restrinja com RBAC e não guarde esse arquivo no Git. Ferramentas de cofre externo resolvem melhor.

> [!atencao] Network Policy fecha os dois lados
>
> Se o cluster tem política de rede restritiva, libere para o `cloudflared` a **saída** na porta 7844 e o acesso aos Services que ele publica. E bloqueie o resto: ele não precisa falar com o banco.
