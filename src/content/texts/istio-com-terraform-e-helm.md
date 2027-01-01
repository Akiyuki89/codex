> [!definicao]
>
> O **Helm** instala programas no Kubernetes a partir de pacotes, os *charts*. O Istio publica os seus. O **Terraform** pode chamar o Helm, e assim o mesh nasce junto com o cluster, a rede e o resto da infraestrutura.

> [!analogia] O móvel em caixas numeradas
>
> O armário vem em quatro caixas: **base, corpo, trilhos, portas**. A ordem está escrita, porque a porta não tem onde se pendurar sem o corpo. Você pode montar com as próprias mãos ou contratar um **montador** que segue a mesma folha e anota o que fez.

```animacao
caixas-numeradas-istio
```

## As caixas

| Ordem | Chart | O que traz | Precisa? |
| --- | --- | --- | --- |
| 1 | `istio/base` | Os tipos novos: VirtualService e companhia | Sempre |
| 2 | `istio/istiod` | O plano de controle | Sempre |
| 3 | `istio/cni` | O agente que prepara a rede dos pods | No ambient; no sidecar, opcional |
| 4 | `istio/ztunnel` | O proxy de cada máquina | Só no ambient |
| 5 | `istio/gateway` | Uma porta de entrada do jeito antigo | Com a Gateway API, não |

## Com o Helm

```yaml valores-istiod.yaml
global:
  variant: distroless
autoscaleMin: 1
resources:
  requests: { cpu: 50m, memory: 256Mi }
meshConfig:
  accessLogFile: /dev/stdout
```

```bash
helm repo add istio https://blob.istio.io/istio-release/charts
helm install istio-base istio/base   -n istio-system --create-namespace --version 1.32.1
helm install istiod     istio/istiod -n istio-system --version 1.32.1 -f valores-istiod.yaml --wait
helm list -n istio-system
```

```text saída
NAME        REVISION  STATUS    CHART        
istio-base  1         deployed  base-1.32.2  
istiod      1         deployed  istiod-1.32.2
```

Atualizar é trocar o número, na mesma ordem:

```bash
helm upgrade istio-base istio/base   -n istio-system --version 1.32.2
helm upgrade istiod     istio/istiod -n istio-system --version 1.32.2 -f valores-istiod.yaml --wait
helm history istiod -n istio-system
```

```text a memória do Helm
REVISION  STATUS      CHART          DESCRIPTION     
1         superseded  istiod-1.32.2  Install complete
2         deployed    istiod-1.32.2  Upgrade complete
```

Com essa memória, `helm rollback istiod 1` volta à revisão anterior.

## Com o Terraform

O mesmo, descrito em arquivo:

```hcl main.tf
terraform {
  required_providers {
    helm = {
      source  = "hashicorp/helm"
      version = "~> 3.0"
    }
  }
}

provider "helm" {
  kubernetes = {
    config_path = var.kubeconfig
  }
}

variable "kubeconfig" { type = string }

locals {
  istio = "1.32.2" # um lugar só para a versão
  repo  = "https://blob.istio.io/istio-release/charts"
}

resource "helm_release" "base" {
  name             = "istio-base"
  repository       = local.repo
  chart            = "base"
  version          = local.istio
  namespace        = "istio-system"
  create_namespace = true
}

resource "helm_release" "istiod" {
  name       = "istiod"
  repository = local.repo
  chart      = "istiod"
  version    = local.istio
  namespace  = helm_release.base.namespace
  values     = [file("${path.module}/valores-istiod.yaml")]

  depends_on = [helm_release.base]
}
```

```bash
terraform init
terraform apply
```

```text saída
helm_release.base: Creating...
helm_release.base: Creation complete after ... 
helm_release.istiod: Creating...
helm_release.istiod: Creation complete after ... 
Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
```

```bash
terraform plan
kubectl get pods -n istio-system
```

```text rodar de novo não muda nada
No changes. Your infrastructure matches the configuration.
NAME                          READY   STATUS    RESTARTS   AGE
istiod-7cf888db85-c7hn9       1/1     Running   0          7s
kiali-6699bbc6db-hvdbd        1/1     Running   0          5h38m
prometheus-6447557fdc-hf865   2/2     Running   0          5h38m
```

O `depends_on` garante a ordem na subida **e** na descida: o istiod sai antes dos tipos.

## Onde parar

```ramos
O Terraform cuida disto?
Cluster, rede, DNS, certificado -> sim
Instalação do Istio -> sim, ou o Argo CD. Um dos dois, nunca ambos
Regras do mesh inteiro, como o mTLS estrito -> pode ser
Rotas, pesos de canário, permissões dos times -> não: mudam toda hora, e pertencem ao Git de cada time
```

Um detalhe do Terraform: para planejar um recurso do Kubernetes, ele precisa que o **tipo já exista**. Instalar o Istio e criar um VirtualService no mesmo `apply` costuma falhar na primeira vez. Separe em duas pastas.

**A ordem em um cluster novo**

```fluxo
Terraform: rede e cluster
Terraform: tipos da Gateway API, istio-base, istiod
Argo CD: regras do mesh
Argo CD: rotas e permissões de cada time
```

> [!nao] Instalar com um e atualizar com outro
>
> Instalou com o Helm, atualizou com o `istioctl`: o Helm não ficou sabendo, e na próxima vez desfaz ou acusa conflito de dono. Escolha **uma** ferramenta para a instalação e escreva qual é no README.

> [!atencao] Versão travada, ordem respeitada
>
> base, istiod, cni, ztunnel. O Helm lembra das versões, o Terraform amarra com o resto. As rotas do dia a dia ficam de fora.
