> [!definicao]
>
> Para ler um **repositório privado**, o Argo CD precisa de uma **credencial**. Ela fica guardada num Secret do Kubernetes, no namespace dele, com um rótulo que diz para que serve.

> [!analogia] A chave do vizinho
>
> Você viaja e pede ao vizinho para regar as plantas. Pode dar o seu molho inteiro, com carro, cofre e escritório. Ou pode fazer **uma cópia da chave do portão**. Se um dia ela se perder, você troca só aquele miolo. O Argo CD é o vizinho: ele precisa entrar e olhar, nada mais.

```animacao
chave-do-vizinho-argocd
```

## O sintoma

Uma aplicação aponta para um repositório fechado, sem credencial:

```text
Sync Status:        Unknown
ComparisonError     Failed to load target state: ... failed to list refs: authentication required: Unauthorized
```

`Unknown` quer dizer: ele não conseguiu ver a foto, então não sabe se a sala está certa.

## Pela linha de comando

```bash
argocd repo add http://gitea.git.svc/loja/cofre.git --username loja --password "$TOKEN"
argocd repo list
```

```text
Repository 'http://gitea.git.svc/loja/cofre.git' added

TYPE  NAME  REPO                                 INSECURE  OCI    LFS    CREDS  STATUS
git         http://gitea.git.svc/loja/cofre.git  false     false  false  true   Successful
```

O comando **testa** antes de guardar. Com a senha errada, ele recusa:

```text
error testing repository connectivity: unable to ls-remote HEAD on repository:
failed to list refs: authentication required: Failed to authenticate user
```

## Uma chave para o prédio todo

Com vinte repositórios, você não quer vinte cadastros. O tipo `repo-creds` vale para **todo endereço que começa assim**:

```yaml credencial.yaml
apiVersion: v1
kind: Secret
metadata:
  name: gitea-loja
  namespace: argocd
  labels:
    argocd.argoproj.io/secret-type: repo-creds
stringData:
  type: git
  url: http://gitea.git.svc/loja
  username: loja
  password: troque-pelo-token
```

Se dois modelos servem para o mesmo endereço, ganha o **mais comprido**, que é o mais específico.

| Rótulo `secret-type` | Vale para |
| --- | --- |
| `repository` | um endereço exato |
| `repo-creds` | todos que começam com o endereço |

Este arquivo tem senha: **não** o coloque aberto no Git. As saídas estão em [Segredos no GitOps](/conceitos/segredos-no-gitops).

## Que tipo de chave usar

| Tipo | Como é | Bom para |
| --- | --- | --- |
| *Deploy key* (SSH) | uma chave por repositório, só leitura | poucos repositórios |
| Token de conta de serviço | texto, com escopo e validade | Gitea, GitLab, Bitbucket |
| GitHub App | instalada na organização, gera tokens curtos | muitos repositórios no GitHub |

Para a *deploy key*, crie um par sem senha, cadastre a parte `.pub` no repositório **sem** permissão de escrita e entregue a outra ao Argo CD:

```bash
ssh-keygen -t ed25519 -N "" -C argocd-entregas -f ./chave
```

```yaml repositorio-ssh.yaml
apiVersion: v1
kind: Secret
metadata:
  name: entregas-ssh
  namespace: argocd
  labels:
    argocd.argoproj.io/secret-type: repository
stringData:
  type: git
  url: git@github.com:loja-exemplo/entregas.git
  sshPrivateKey: |
    cole-aqui-a-chave-privada
```

A GitHub App usa os campos `githubAppID`, `githubAppInstallationID` e `githubAppPrivateKey` no lugar da senha.

> [!sim] Uma credencial de máquina, só de leitura, com validade
>
> Quando uma pessoa sai da empresa, os deploys continuam. E, se a chave vazar, ninguém consegue empurrar código com ela.

> [!nao] O token pessoal do líder
>
> Ele costuma abrir **todos** os repositórios da pessoa, inclusive para escrita. No dia em que a conta for encerrada, tudo vira `Unknown`.

> [!atencao] Detalhes que travam por horas
>
> O endereço da aplicação precisa ser igual ao da credencial: `https://` não casa com `git@`. No GitLab, termine com `.git`, pois sem isso ele responde com um redirecionamento que o Argo CD não segue. E, se o servidor SSH for seu, cadastre a identidade dele em `argocd-ssh-known-hosts-cm`.
