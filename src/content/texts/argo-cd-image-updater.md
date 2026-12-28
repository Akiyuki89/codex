> [!definicao]
>
> O **Argo CD Image Updater** é um programa separado que **vigia o registry** e, ao surgir uma imagem nova, **atualiza a versão** usada pela aplicação.

> [!analogia] O assinante da revista
>
> Você assina uma revista e pede ao porteiro: “toda edição nova desta coleção, troque na mesa da sala”. Ele não troca pela primeira revista que passar: só pela **coleção** que você disse. E anota no caderno da portaria cada troca. A coleção é a regra de versão. O caderno é o Git.

```animacao
assinante-da-revista-argocd
```

## Precisa dele?

Existem dois jeitos de a versão nova chegar ao Git:

| Jeito | Como | Quando |
| --- | --- | --- |
| O CI escreve | depois de construir, ele faz o commit | você constrói a imagem |
| O Image Updater escreve | ele vê a imagem no registry | a imagem vem de fora, ou são muitas |

Se o seu CI já constrói a imagem, comece pelo primeiro. É uma peça a menos.

## Instalar

Ele mora junto do Argo CD, e é instalado à parte:

```bash
kubectl apply -n argocd --server-side \
  -f https://raw.githubusercontent.com/argoproj-labs/argocd-image-updater/v1.5.1/config/install.yaml
```

## A regra

```yaml atualizador.yaml
apiVersion: argocd-image-updater.argoproj.io/v1alpha1
kind: ImageUpdater
metadata:
  name: loja
  namespace: argocd
spec:
  writeBackConfig:
    method: git:secret:git-escrita
    gitConfig:
      repository: ssh://git@gitea.git.svc:2222/loja/entregas.git
      branch: main
      writeBackTarget: kustomization
  applicationRefs:
    - namePattern: loja-teste
      images:
        - alias: vitrine
          imageName: ghcr.io/stefanprodan/podinfo:7.x
          commonUpdateSettings:
            updateStrategy: semver
```

- `namePattern` diz de quais aplicações ele cuida.
- `7.x` é a coleção: qualquer 7, nunca a 8.
- `method: git` faz ele gravar no repositório, com a chave do Secret `git-escrita`.
- `writeBackTarget: kustomization` faz ele editar o `kustomization.yaml`, como você faria.

O teste estava na 7.0.0. Em segundos:

```text
Setting new image to ghcr.io/stefanprodan/podinfo:7.1.0
git push origin main
Processing results: applications=1 images_considered=1 images_skipped=0 images_updated=1 errors=0
```

E no histórico do Git:

```text
argocd-image-updater | build: automatic update of loja-teste
updates image stefanprodan/podinfo tag '7.0.0' to '7.1.0'
```

Daí em diante é o caminho normal: o Argo CD vê o commit e entrega.

## Como ele escolhe

| Estratégia | Pega |
| --- | --- |
| `semver` | a maior versão que cabe na regra (o padrão) |
| `newest-build` | a construída por último |
| `digest` | a mesma tag, quando o conteúdo dela mudou |
| `alphabetical` | a última em ordem alfabética |
| `calver` | a mais nova por data no nome |

## O outro modo de gravar

Sem configurar nada, o método é `argocd`: ele muda a **Application no cluster**, e o Git continua com a versão velha. Se a ficha da aplicação também está no Git, os dois brigam. E, se você recriar o cluster, a versão volta no tempo. Para GitOps, use `git`.

Com GitHub, GitLab ou Gitea, ele também pode abrir um *pull request* em vez de empurrar direto. É a opção certa quando a branch é protegida.

> [!sim] Em teste, com regra estreita
>
> O ambiente de teste recebe sozinho toda correção `7.x`. A produção recebe por [promoção](/conceitos/promocao-entre-ambientes).

> [!nao] `newest-build` em produção
>
> Alguém constrói uma imagem de experiência num sábado, e ela é a mais nova. Vai para o ar.

> [!atencao] A chave dele escreve
>
> O Argo CD só precisa **ler** o repositório. O Image Updater precisa **escrever**. Use uma credencial separada, só desse repositório. No nosso teste, com um endereço `http://` puro, ele recusou com `unknown repository type`: use HTTPS ou SSH.
