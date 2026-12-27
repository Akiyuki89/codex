> [!definicao]
>
> Instalar o Argo CD é **aplicar um arquivo YAML** no cluster. Ele cria o namespace, os três tipos novos, as permissões e as sete peças.

> [!analogia] Montar a barraca antes de dormir nela
>
> Primeiro você escolhe um **terreno plano** (o cluster). Depois abre a sacola e segue a ordem das varetas (o arquivo oficial). Por fim, confere se **todas as estacas** estão firmes antes de entrar. Quem pula a última parte descobre o problema de madrugada.

```animacao
montar-a-barraca-argocd
```

## O que você precisa

- **Docker** funcionando.
- **kubectl**, para falar com o cluster.
- **kind**, que cria um cluster dentro do Docker. Se ele é novidade, veja [Cluster local com kind](/conceitos/cluster-local-com-kind).

Já tem um cluster? Pule o próximo passo.

## 1. O terreno

```bash
kind create cluster --name decorador
kubectl get nodes
```

## 2. A barraca

```bash
kubectl create namespace argocd
kubectl apply -n argocd --server-side --force-conflicts \
  -f https://raw.githubusercontent.com/argoproj/argo-cd/v3.6.7/manifests/install.yaml
```

Aparecem umas 60 linhas terminadas em `serverside-applied`. Duas opções merecem explicação:

- **`--server-side`** — o apply comum guarda uma cópia do arquivo numa anotação, e a anotação tem limite de 262 KB. O tipo `ApplicationSet` passa disso. Pelo servidor, a cópia não é guardada.
- **`--force-conflicts`** — se outra ferramenta já mexeu nesses campos, a instalação assume o controle deles.

## 3. As estacas

Baixar as imagens leva um ou dois minutos. Espere todas ficarem prontas:

```bash
kubectl wait --for=condition=Ready pods --all -n argocd --timeout=300s
```

```text
pod/argocd-application-controller-0 condition met
pod/argocd-applicationset-controller-66bb86dc56-g2vst condition met
pod/argocd-dex-server-6b9fc4dcb5-jvq58 condition met
pod/argocd-notifications-controller-b9879b4f4-qh7zx condition met
pod/argocd-redis-858d85dc4f-nc5qr condition met
pod/argocd-repo-server-bbbd46774-js9dh condition met
pod/argocd-server-5d696b767d-4dlrg condition met
```

## 4. A linha de comando

O programa `argocd` roda no **seu** computador. No macOS ou no Linux com Homebrew:

```bash
brew install argocd
```

Ou baixe o arquivo direto, no Linux:

```bash
curl -sSL -o argocd https://github.com/argoproj/argo-cd/releases/download/v3.6.7/argocd-linux-amd64
sudo install -m 555 argocd /usr/local/bin/argocd
argocd version --client
```

## Qual arquivo instalar

| Arquivo | Para quê |
| --- | --- |
| `install.yaml` | O completo. É o desta trilha |
| `core-install.yaml` | Sem tela, sem login |
| `ha/install.yaml` | Cópias extras de cada peça. Pede **três nós** |
| `namespace-install.yaml` | Sem poder sobre o cluster inteiro, só em namespaces liberados |

Há também um chart de Helm, mantido pela comunidade, para quem já instala tudo assim.

## Confira a versão do Kubernetes

Cada versão do Argo CD é testada com algumas do Kubernetes. A 3.6 é testada da **1.34 à 1.37**.

> [!nao] Usar o endereço com stable em produção
>
> O endereço com `stable` muda sozinho a cada lançamento. Reinstalar amanhã pode trazer outra versão. Escreva o número: `v3.6.7`.

> [!atencao] O erro que quase todo mundo vê
>
> Sem `--server-side`, o apply para com `metadata.annotations: Too long`. Não é defeito do arquivo nem do seu cluster. Repita com as duas opções acima.
