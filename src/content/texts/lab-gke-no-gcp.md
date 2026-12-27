> [!definicao]
>
> Você vai criar um cluster **GKE Autopilot**, publicar uma aplicação em três zonas, abrir a porta de entrada com a **Gateway API**, dar identidade a um Pod e fazer um **canary**.

> [!analogia] O hotel com serviço completo
>
> No **Standard**, você aluga o prédio e contrata a equipe. No **Autopilot**, você diz "**preciso de três quartos deste tamanho**", e eles aparecem limpos. Paga pelo quarto reservado, dormindo nele ou não.

> [!nao] Ele cria recursos pagos
>
> O crédito mensal do GKE costuma cobrir a taxa de **um** cluster Autopilot. Sobram os Pods e o balanceador: cerca de US$ 0,10 por hora. **Destrua no fim.**

```animacao
quartos-prontos
```

## 1. O cluster

```arvore
lab/
├── main.tf
├── cluster.tf
└── k8s/
    ├── loja.yaml
    ├── entrada.yaml
    ├── escala.yaml
    └── leitor.yaml
```

```hcl main.tf
terraform {
  required_version = ">= 1.11"
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 8.12"
    }
  }
}

variable "projeto" {
  type = string
}

provider "google" {
  project = var.projeto
  region  = "southamerica-east1"
}

resource "google_project_service" "apis" {
  for_each           = toset(["compute.googleapis.com", "container.googleapis.com"])
  service            = each.key
  disable_on_destroy = false
}

data "google_project" "lab" {}
```

```hcl cluster.tf
resource "google_compute_network" "lab" {
  name                    = "lab-gke"
  auto_create_subnetworks = false
  depends_on              = [google_project_service.apis]
}

resource "google_compute_subnetwork" "lab" {
  name                     = "lab-gke"
  network                  = google_compute_network.lab.id
  ip_cidr_range            = "10.70.0.0/22"
  private_ip_google_access = true

  secondary_ip_range {
    range_name    = "pods"
    ip_cidr_range = "10.72.0.0/16"
  }
  secondary_ip_range {
    range_name    = "servicos"
    ip_cidr_range = "10.71.0.0/20"
  }
}

resource "google_container_cluster" "lab" {
  name                = "lab"
  location            = "southamerica-east1"
  enable_autopilot    = true
  deletion_protection = false # só no laboratório

  network    = google_compute_network.lab.id
  subnetwork = google_compute_subnetwork.lab.id
  ip_allocation_policy {
    cluster_secondary_range_name  = "pods"
    services_secondary_range_name = "servicos"
  }

  release_channel {
    channel = "REGULAR"
  }
  gateway_api_config {
    channel = "CHANNEL_STANDARD"
  }
  # nós sem IP público, e o painel de controle por um nome protegido pelo IAM
  private_cluster_config {
    enable_private_nodes = true
  }
  control_plane_endpoints_config {
    dns_endpoint_config {
      allow_external_traffic = true
    }
  }
}

# um bucket que só o Pod "leitor" pode ler
resource "google_storage_bucket" "lab" {
  name                        = "${var.projeto}-lab-gke"
  location                    = "southamerica-east1"
  uniform_bucket_level_access = true
  public_access_prevention    = "enforced"
  force_destroy               = true
}

resource "google_storage_bucket_object" "ola" {
  bucket  = google_storage_bucket.lab.name
  name    = "ola.txt"
  content = "lido sem nenhuma chave\n"
}

resource "google_storage_bucket_iam_member" "leitor" {
  bucket = google_storage_bucket.lab.name
  role   = "roles/storage.objectViewer"
  member = "principal://iam.googleapis.com/projects/${data.google_project.lab.number}/locations/global/workloadIdentityPools/${var.projeto}.svc.id.goog/subject/ns/loja/sa/leitor"

  depends_on = [google_container_cluster.lab] # o pool nasce com o primeiro cluster
}
```

```bash
export PROJETO=TROQUE
terraform init && terraform apply -var=projeto=$PROJETO   # uns dez minutos
gcloud container clusters get-credentials lab --region=southamerica-east1 --dns-endpoint --project=$PROJETO
kubectl get nodes   # talvez nenhum: ainda não há Pods
```

## 2. A aplicação

Duas versões do mesmo programa, de exemplo, do próprio Google:

```yaml k8s/loja.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: loja
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: loja-v1
  namespace: loja
spec:
  replicas: 3
  selector:
    matchLabels: { app: loja, versao: v1 }
  template:
    metadata:
      labels: { app: loja, versao: v1 }
    spec:
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: topology.kubernetes.io/zone
          whenUnsatisfiable: ScheduleAnyway
          labelSelector:
            matchLabels: { app: loja, versao: v1 }
      containers:
        - name: loja
          image: us-docker.pkg.dev/google-samples/containers/gke/hello-app:1.0
          ports:
            - containerPort: 8080
          readinessProbe:
            httpGet: { path: /, port: 8080 }
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits: { memory: 128Mi }
          securityContext:
            runAsNonRoot: true
            runAsUser: 65532 # a imagem usa um nome, e o Kubernetes quer o número
            allowPrivilegeEscalation: false
            capabilities: { drop: [ALL] }
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: loja-v2
  namespace: loja
spec:
  replicas: 1
  selector:
    matchLabels: { app: loja, versao: v2 }
  template:
    metadata:
      labels: { app: loja, versao: v2 }
    spec:
      containers:
        - name: loja
          image: us-docker.pkg.dev/google-samples/containers/gke/hello-app:2.0
          ports:
            - containerPort: 8080
          readinessProbe:
            httpGet: { path: /, port: 8080 }
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits: { memory: 128Mi }
          securityContext:
            runAsNonRoot: true
            runAsUser: 65532 # a imagem usa um nome, e o Kubernetes quer o número
            allowPrivilegeEscalation: false
            capabilities: { drop: [ALL] }
---
apiVersion: v1
kind: Service
metadata:
  name: loja-v1
  namespace: loja
spec:
  selector: { app: loja, versao: v1 }
  ports:
    - port: 80
      targetPort: 8080
---
apiVersion: v1
kind: Service
metadata:
  name: loja-v2
  namespace: loja
spec:
  selector: { app: loja, versao: v2 }
  ports:
    - port: 80
      targetPort: 8080
```

## 3. A entrada, com 90 e 10

```yaml k8s/entrada.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: entrada
  namespace: loja
spec:
  gatewayClassName: gke-l7-global-external-managed
  listeners:
    - name: http
      protocol: HTTP
      port: 80
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: loja
  namespace: loja
spec:
  parentRefs:
    - name: entrada
  rules:
    - backendRefs:
        - name: loja-v1
          port: 80
          weight: 90
        - name: loja-v2
          port: 80
          weight: 10
```

```bash
kubectl apply -f k8s/loja.yaml -f k8s/entrada.yaml
kubectl -n loja get pods -o wide -w     # os nós aparecem sozinhos

# o balanceador leva de cinco a dez minutos
kubectl -n loja wait gateway/entrada --for=condition=Programmed --timeout=15m
IP=$(kubectl -n loja get gateway entrada -o jsonpath='{.status.addresses[0].value}')
until curl -sf "http://$IP/" > /dev/null; do sleep 10; done
for i in $(seq 50); do curl -s "http://$IP/" | grep Version; done | sort | uniq -c
```

Perto de 45 respostas da versão 1 e 5 da versão 2. Mude os pesos para `0` e `100`, aplique de novo e repita.

## 4. A identidade do Pod

```yaml k8s/leitor.yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: leitor
  namespace: loja
---
apiVersion: batch/v1
kind: Job
metadata:
  name: leitor
  namespace: loja
spec:
  backoffLimit: 2
  template:
    spec:
      serviceAccountName: leitor # a identidade
      restartPolicy: Never
      containers:
        - name: leitor
          image: gcr.io/google.com/cloudsdktool/google-cloud-cli:slim
          command: ["gcloud", "storage", "cat", "gs://TROQUE-lab-gke/ola.txt"]
          resources:
            requests: { cpu: 250m, memory: 512Mi }
            limits: { memory: 512Mi }
```

```bash
sed "s/TROQUE/$PROJETO/" k8s/leitor.yaml | kubectl apply -f -
kubectl -n loja wait job/leitor --for=condition=Complete --timeout=5m
kubectl -n loja logs job/leitor
```

Agora troque `serviceAccountName` para `default` e rode de novo, com outro nome. Vem um **403**: o papel foi dado **àquela** conta, e não ao cluster.

> [!atencao] Os nós não têm IP público
>
> Mesmo assim, o Pod baixou a imagem e leu o bucket. O caminho até as APIs do Google é o [Private Google Access](/conceitos/private-google-access) da sub-rede. Para baixar algo **de fora** do Google, faltaria um NAT.

## 5. A escala

```yaml k8s/escala.yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: loja-v1
  namespace: loja
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: loja-v1
  minReplicas: 3
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 50
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: loja-v1
  namespace: loja
spec:
  minAvailable: 2
  selector:
    matchLabels: { app: loja, versao: v1 }
```

```bash
kubectl apply -f k8s/escala.yaml
timeout 300 sh -c 'seq 1000000 | xargs -P 50 -I{} curl -s -o /dev/null "http://$0/"' "$IP" &
kubectl -n loja get hpa,pods -w
```

| Prova | Como | O que olhar |
| --- | --- | --- |
| **Matar um Pod** | `kubectl -n loja delete pod` em um deles | Nasce outro? Houve erro na entrada? |
| **Imagem que não existe** | `kubectl -n loja set image deploy/loja-v1 loja=nao/existe:1` | Os antigos continuam atendendo |
| **Voltar** | `kubectl -n loja rollout undo deploy/loja-v1` | Em quantos segundos? |

## 6. Desafios

- [ ] HTTPS com o [Certificate Manager](/conceitos/certificate-manager) e um domínio seu
- [ ] Uma [NetworkPolicy](/conceitos/rede-no-gke) que só deixe o balanceador entrar
- [ ] Rodar a versão 2 em [Spot](/conceitos/escala-no-gke) e comparar o preço
- [ ] Trocar o `kubectl apply` pelo [Config Sync](/conceitos/platform-engineering-no-gcp)

## 7. Limpar

A ordem importa. O balanceador foi criado pelo **Kubernetes**, e o Terraform não o conhece:

```bash
kubectl delete -f k8s/entrada.yaml     # espere sumir
kubectl delete namespace loja
gcloud compute forwarding-rules list   # vazio?
terraform destroy -var=projeto=$PROJETO
```

> [!atencao] O `destroy` parou na rede
>
> "The network resource is already being used by..." é uma regra ou um grupo de endereços que o cluster deixou para trás. Ache com `gcloud compute network-endpoint-groups list` e `gcloud compute firewall-rules list`, apague e repita.

> [!dominio]
>
> No Autopilot, a conta é a soma dos `requests`. Um Pod que **pede** 1 processador e **usa** 0,05 paga vinte vezes o necessário, e o cluster parece saudável. Uma semana depois de publicar, compare o que cada um pede com o que usa. É a otimização mais rentável do Kubernetes, e a menos feita.
