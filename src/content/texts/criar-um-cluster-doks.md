> [!definicao]
>
> Criar um **cluster** é pedir à DigitalOcean um plano de controle e um grupo de máquinas. Em alguns minutos ele fica pronto, e o seu `kubectl` passa a falar com ele por um arquivo de acesso, o **kubeconfig**.

> [!analogia] A inauguração do galpão
>
> Você escolhe a cidade, o tamanho e quantas docas. Depois de pronto, recebe um **molho de chaves**. A partir daí, manda as caixas, e a equipe do galpão arruma. Mudar o galpão de cidade não dá: seria construir outro.

```animacao
inauguracao-do-galpao-digitalocean
```

## O que decidir antes

| Escolha | Muda depois? |
| --- | --- |
| Região e VPC | Não |
| Faixas de rede de contêineres e serviços | Não |
| Tamanho das máquinas | Não no mesmo grupo: cria-se outro |
| Número de nós | Sim |
| Alta disponibilidade | Dá para ligar depois |
| Versão | Só para cima |

## Com doctl

```bash
doctl kubernetes options versions
doctl kubernetes options sizes
doctl kubernetes cluster create quiosque \
  --region nyc3 \
  --version latest \
  --node-pool "name=geral;size=s-2vcpu-4gb;count=2" \
  --ha=false
kubectl get nodes
```

Ao terminar, o `doctl` já grava o acesso no seu computador. Em outra máquina, use:

```bash
doctl kubernetes cluster kubeconfig save quiosque
```

## Com Terraform

```hcl cluster.tf
data "digitalocean_kubernetes_versions" "atual" {
  version_prefix = "1.36."
}

resource "digitalocean_kubernetes_cluster" "producao" {
  name          = "quiosque-producao"
  region        = "nyc3"
  version       = data.digitalocean_kubernetes_versions.atual.latest_version
  vpc_uuid      = digitalocean_vpc.quiosque.id
  ha            = true
  auto_upgrade  = true
  surge_upgrade = true

  maintenance_policy {
    day        = "sunday"
    start_time = "07:00"
  }

  node_pool {
    name       = "geral"
    size       = "s-2vcpu-4gb"
    node_count = 2
  }
}
```

O horário da manutenção é em **UTC**: 07:00 lá são 4 da manhã em São Paulo.

## O primeiro programa

```yaml ola.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ola
spec:
  replicas: 2
  selector:
    matchLabels:
      app: ola
  template:
    metadata:
      labels:
        app: ola
    spec:
      containers:
        - name: ola
          image: nginx:1.29-alpine
          ports:
            - containerPort: 80
          resources:
            requests:
              cpu: 50m
              memory: 64Mi
            limits:
              memory: 128Mi
          readinessProbe:
            httpGet:
              path: /
              port: 80
```

```bash
kubectl apply -f ola.yaml
kubectl get pods
kubectl port-forward deployment/ola 8080:80
```

Abra `http://localhost:8080`. Para receber visitas de fora, siga para o [tráfego no DOKS](/conceitos/trafego-no-doks).

## Proteger o acesso

O endereço da API do cluster é público, embora exija credencial. Dá para aceitar só os seus endereços:

```bash
doctl kubernetes cluster update quiosque \
  --enable-control-plane-firewall=true \
  --control-plane-firewall-allowed-addresses "198.51.100.7/32"
```

> [!sim] Cluster descartável
>
> Guarde tudo o que existe nele em Git. Se der para apagar o cluster e refazer em uma hora, a próxima troca de versão deixa de assustar.

> [!nao] Instalar pelo Terraform no mesmo projeto
>
> Criar o cluster e, na mesma execução, instalar coisas dentro dele causa erros de ordem. Separe em dois projetos, ou use [Argo CD](/conceitos/o-que-e-argo-cd).

> [!atencao] Apagar o cluster não apaga tudo
>
> Balanceadores e volumes criados pelo Kubernetes podem sobrar e continuar cobrando. Use `doctl kubernetes cluster delete quiosque --dangerous`, que remove o que está associado, ou confira as listas depois. Atenção: isso apaga também os **dados** dos volumes.
