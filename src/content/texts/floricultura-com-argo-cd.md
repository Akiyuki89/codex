> [!definicao]
>
> **Entrega progressiva** é levar uma mudança por etapas, cada uma com mais gente e mais risco, e parar sozinho quando algo vai mal. O **Argo CD** cuida do “onde e o quê”. O **Argo Rollouts** cuida do “aos poucos”.

> [!analogia] O passaporte carimbado
>
> Para embarcar num navio antigo, a pessoa passava por três balcões. O médico carimbava. A alfândega só atendia quem tinha o **carimbo do médico**. O capitão só aceitava quem tinha **os dois**. Ninguém precisava telefonar: bastava olhar o passaporte.

```animacao
passaporte-carimbado-argocd
```

## A floricultura Jasmim

| Ambiente | Cópias | Quem julga a versão nova | Para que serve |
| --- | --- | --- | --- |
| `teste` | 1 | Ninguém, só precisa ligar | Ver a mudança em segundos |
| `homologacao` | 2 | Uma tarefa que faz vinte visitas | Ensaiar a troca |
| `producao` | 5 | Um fiscal que mede os clientes de verdade | Vender flores |

A vitrine é o `podinfo`, um sitezinho feito para demonstrações. Ele tem versões publicadas e uma opção de falhar de propósito, que vai ser útil. O projeto não é o site. É **o caminho até ele**.

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| A mudança que atinge tudo | Um ajuste na base muda produção no mesmo minuto | Cada ambiente preso a um commit |
| A versão ruim | Todo cliente vê o erro até alguém acordar | Um quinto das cópias primeiro, e um fiscal automático |
| O remendo à mão | O cluster fica diferente do que está escrito | O Argo CD desfaz em segundos |
| A pressa | “Promove logo, depois a gente testa” | Sem carimbo do ambiente anterior, o roteiro recusa |
| A véspera de festa | Alguém publica no Dia das Mães | Janela fechada, com saída de emergência |

## As pastas

```arvore
floricultura/
├── laboratorio/  # cluster, Git e Argo CD
├── entregas/  # vira o repositório Git
│   ├── raiz.yaml  # o único aplicado à mão
│   ├── plataforma/  # projetos, ferramentas e o molde dos ambientes
│   ├── ferramentas/  # Argo Rollouts e Prometheus
│   ├── ambientes/  # três fichas de duas linhas
│   ├── loja/
│   │   ├── base/
│   │   └── ambientes/
│   ├── conferir.sh
│   ├── promover.sh
│   └── voltar.sh
├── medir/
└── testes/
```

## O laboratório

```yaml laboratorio/kind.yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
name: codex-floricultura
networking: { apiServerAddress: 127.0.0.1, apiServerPort: 31443 }
nodes:
  - role: control-plane
    extraPortMappings:
      - { containerPort: 31180, hostPort: 31180, listenAddress: 127.0.0.1 } # a loja de produção
      - { containerPort: 31181, hostPort: 31181, listenAddress: 127.0.0.1 } # o Git
      - { containerPort: 31182, hostPort: 31182, listenAddress: 127.0.0.1 } # a tela do Argo CD
```

```yaml laboratorio/gitea.yaml
apiVersion: v1
kind: Namespace
metadata: { name: git }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: gitea, namespace: git }
spec:
  selector: { matchLabels: { app: gitea } }
  template:
    metadata: { labels: { app: gitea } }
    spec:
      containers:
        - name: gitea
          image: docker.io/gitea/gitea:28.5.0-rootless
          env:
            - { name: GITEA__security__INSTALL_LOCK, value: "true" }
            - { name: GITEA__database__DB_TYPE, value: sqlite3 }
            - { name: GITEA__server__ROOT_URL, value: "http://gitea.git.svc/" }
            - { name: GITEA__repository__ENABLE_PUSH_CREATE_USER, value: "true" }
            - { name: GITEA__repository__DEFAULT_PUSH_CREATE_PRIVATE, value: "false" }
            - { name: GITEA__security__ALLOWED_HOST_LIST, value: private } # sem isto, ele não chama endereços de dentro do cluster
            - { name: GITEA__webhook__SKIP_TLS_VERIFY, value: "true" }
          ports: [{ containerPort: 3000 }]
          readinessProbe: { httpGet: { path: /api/healthz, port: 3000 }, periodSeconds: 2 }
          resources: { requests: { cpu: 50m, memory: 128Mi }, limits: { memory: 400Mi } }
---
apiVersion: v1
kind: Service
metadata: { name: gitea, namespace: git }
spec: { type: NodePort, selector: { app: gitea }, ports: [{ port: 80, targetPort: 3000, nodePort: 31181 }] }
```

```bash laboratorio/ligar.sh
#!/usr/bin/env bash
# Um cluster de uma máquina, com Git próprio, Argo CD e a floricultura. Tudo em 3 GB.
set -euo pipefail
cd "$(dirname "$0")"
nome=codex-floricultura; export KUBECONFIG=$PWD/kubeconfig KIND_EXPERIMENTAL_DOCKER_NETWORK=$nome
git_=http://127.0.0.1:31181 senha=$(openssl rand -hex 12) segredo=$(openssl rand -hex 24)
docker network inspect "$nome" >/dev/null 2>&1 || docker network create --label codex=lab --subnet 10.232.0.0/24 "$nome" >/dev/null
kind create cluster --config kind.yaml --image "${IMAGEM_DO_NO:-kindest/node:v1.37.0}"
docker update --memory 3g --memory-swap 3g "$nome-control-plane" >/dev/null

echo "— o Git"
kubectl apply -f gitea.yaml >/dev/null
kubectl rollout status deployment/gitea -n git --timeout=300s
kubectl exec -n git deploy/gitea -- gitea admin user create --username jasmim --password "$senha" \
  --email jasmim@exemplo.com --admin --must-change-password=false >/dev/null
api() { curl -fsS -u "jasmim:$senha" -H 'Content-Type: application/json' "$git_/api/v1$1" -d "$2"; }
rm -rf trabalho; cp -r ../entregas trabalho; cd trabalho
git init -q -b main; git config user.name Laboratorio; git config user.email lab@exemplo.com
git remote add origin "http://jasmim:$senha@127.0.0.1:31181/jasmim/entregas.git"
git add .; git commit -qm "A floricultura"
primeiro=$(git rev-parse HEAD)
sed -i "s/^revisao: .*/revisao: \"$primeiro\"/" ambientes/{homologacao,producao}.yaml
git commit -qam "Homologação e produção apontam para um commit"
git push -q -u origin main; cd ..

echo "— o Argo CD"
kubectl create namespace argocd >/dev/null
kubectl apply -k argocd --server-side --force-conflicts >/dev/null
selo=$(api /users/jasmim/tokens '{"name":"carimbos","scopes":["write:repository"]}' | jq -r .sha1)
kubectl patch secret argocd-notifications-secret -n argocd --type merge -p "{\"stringData\":{\"gitea-token\":\"$selo\"}}" >/dev/null
kubectl patch secret argocd-secret -n argocd --type merge -p "{\"stringData\":{\"webhook.gogs.secret\":\"$segredo\"}}" >/dev/null
# A campainha: a cada push, o Git avisa o Argo CD
api /repos/jasmim/entregas/hooks "{\"type\":\"gogs\",\"active\":true,\"events\":[\"push\"],\"config\":{
  \"url\":\"https://argocd-server.argocd.svc/api/webhook\",\"content_type\":\"json\",\"secret\":\"$segredo\"}}" >/dev/null
kubectl rollout status deployment/argocd-server -n argocd --timeout=300s
kubectl rollout status deployment/argocd-repo-server -n argocd --timeout=300s
kubectl apply -f trabalho/raiz.yaml
echo "Git: $git_ (jasmim / $senha)   Argo CD: https://127.0.0.1:31182"
```

Olhe três pontos:

- A pasta `entregas` é copiada para `trabalho/` e vira um repositório de verdade, com o servidor Git dentro do cluster. É em `trabalho/` que você mexe.
- O segundo commit prende homologação e produção ao **primeiro**. É o ponteiro de que o projeto inteiro depende.
- A **campainha** (*webhook*) avisa o Argo CD a cada `push`. Sem ela, ele só descobre uma mudança quando passa olhando, de três em três minutos.

O kind precisa de Docker com uns 4 GB livres. Você também vai usar `kubectl`, `jq` e `openssl`.

```bash
chmod +x */*.sh
laboratorio/ligar.sh
export KUBECONFIG=$PWD/laboratorio/kubeconfig
kubectl config current-context        # confira: kind-codex-floricultura
kubectl get applications -n argocd
```

```text
NAME                       SYNC STATUS   HEALTH STATUS
floricultura-homologacao   Synced        Healthy
floricultura-producao      Synced        Healthy
floricultura-teste         Synced        Healthy
prometheus                 Synced        Healthy
raiz                       Synced        Healthy
rollouts                   Synced        Healthy
```

Só a `raiz` foi aplicada. As outras cinco nasceram dela. Do `ligar.sh` até essa tela foram de 2 a 2 minutos e meio, contando criar o cluster.

## Aonde queremos chegar

| Pergunta | Antes | Neste projeto |
| --- | --- | --- |
| Quanto tempo do `push` até o cluster? | 3 minutos | Menos de 2 segundos |
| Quantas visitas uma versão ruim estraga em 3 minutos? | 29%, e subindo | 1%, e parou |
| Quem percebe que ela é ruim? | Alguém, algum dia | O fiscal, em 30 segundos |
| Um remendo feito à mão dura quanto? | Até alguém descobrir | Meio segundo |
| O cluster sumiu. E agora? | Uma tarde de memória | Um pouco mais de 2 minutos |

O “antes” das duas primeiras linhas foi medido. As outras três são o que se vê por aí, sem número nosso.

> [!atencao] Um cluster só, por economia
>
> Aqui os três ambientes são três namespaces do mesmo cluster. Numa empresa, produção costuma ter o **seu** cluster, e a ficha do ambiente ganha uma linha com o endereço dele. O resto do desenho não muda. O que este laboratório não prova é o isolamento: se a máquina cair, caem os três.
