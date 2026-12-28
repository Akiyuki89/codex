> [!definicao]
>
> O **backup** do Argo CD é uma cópia do que ele guarda no cluster: aplicações, projetos, ajustes e credenciais. A **atualização** é aplicar o manifesto de uma versão mais nova por cima.

> [!analogia] A mala de emergência
>
> Quem mora em região de enchente deixa uma mala pronta. Não cabe a casa, e nem precisa: móvel se compra de novo. Vão os **documentos**, que ninguém refaz numa tarde. No Argo CD, a mobília está no Git. As credenciais são os documentos.

```animacao
mala-de-emergencia-argocd
```

## O que está onde

| Coisa | Já está no Git? | Refaz sozinho? |
| --- | --- | --- |
| Manifestos dos programas | sim | sim |
| Applications e projetos | se você os escreveu em arquivo | sim |
| `argocd-cm`, `argocd-rbac-cm` | deveria | sim |
| Credenciais de repositórios e clusters | não | **não** |
| Chave do Sealed Secrets | não | **não** |
| Token das notificações (`argocd-notifications-secret`) | não | **não** |
| Cache do Redis | não | sim, sozinho |

Quanto mais coisas na coluna do sim, menor a mala.

## Fazer a cópia

```bash
argocd admin export -n argocd > argocd-backup.yaml
```

O arquivo tem ConfigMaps, Secrets, projetos e aplicações, em YAML comum. **As senhas estão ali em base64.** Cifre o arquivo e guarde fora do cluster, nunca no Git.

Três peças ficam **fora** desta cópia: os textos e o token das [notificações](/conceitos/notificacoes-do-argo-cd) (`argocd-notifications-cm` e `argocd-notifications-secret`) e os ajustes de `argocd-cmd-params-cm`. Guarde-as à parte.

O `-n argocd` importa. No namespace errado, o comando para com erro, e o `>` deixa um arquivo **vazio** no lugar. Num script que não confere erros, você só descobre no dia da volta.

Para levar só as fichas a outro cluster, sem o estado atual, acrescente `--strip-status`.

## Voltar

Num cluster novo, instale a **mesma versão** e importe:

```bash
kubectl create namespace argocd
kubectl apply -n argocd --server-side --force-conflicts \
  -f https://raw.githubusercontent.com/argoproj/argo-cd/v3.6.7/manifests/install.yaml
argocd admin import -n argocd - < argocd-backup.yaml
```

Assim que as aplicações aparecem, ele lê o Git e reconstrói o resto. Com uma [aplicação raiz](/conceitos/app-of-apps), basta aplicar a raiz e as credenciais.

## Atualizar

As versões têm três números, como `3.6.7`:

| Muda | Exemplo | Risco |
| --- | --- | --- |
| O último | 3.6.6 → 3.6.7 | só consertos |
| O do meio | 3.5 → 3.6 | pode pedir um ajuste |
| O primeiro | 2 → 3 | muda comportamento |

O passo a passo:

**Uma versão de cada vez**

```fluxo
Leia as notas da versão, em Upgrading, na documentação
Faça a cópia
Aplique num cluster de teste
Confira se alguma aplicação ficou OutOfSync sem motivo
Aplique em produção, num horário calmo
```

O comando é o mesmo da instalação, com o número novo. Aplique o **manifesto inteiro**, e não só troque a imagem: as permissões e os ajustes também mudam.

```bash
kubectl apply -n argocd --server-side --force-conflicts \
  -f https://raw.githubusercontent.com/argoproj/argo-cd/v3.6.7/manifests/install.yaml
kubectl rollout status deployment argocd-server -n argocd
argocd version
```

Pulou de 3.3 para 3.6? Leia as notas de 3.4, 3.5 e 3.6. As três valem.

Durante a troca, as aplicações continuam no ar. Só as entregas esperam alguns minutos.

## O que olhar depois

- **Diferenças novas.** Uma versão nova pode trazer um Helm ou um Kustomize novo, e o resultado muda numa vírgula. Se muitas aplicações ficam `OutOfSync` juntas, é isso.
- **Permissões.** A versão 3.0 separou a permissão sobre a aplicação da permissão sobre os recursos dela.
- **Versão do Kubernetes.** Cada versão do Argo CD é testada com algumas. A 3.6 cobre da 1.34 à 1.37.

> [!sim] O Argo CD cuidando de si mesmo
>
> Uma aplicação pode apontar para o manifesto do próprio Argo CD, no seu repositório. Atualizar vira um *pull request*. Deixe o `prune` desligado nela.

> [!nao] Ficar anos sem atualizar
>
> Só as versões recentes recebem correção de segurança. Dez versões de atraso viram dez leituras de uma vez, com medo.

> [!atencao] Backup que nunca voltou não é backup
>
> Uma vez por trimestre, crie um cluster local, importe a cópia e veja as aplicações nascerem. Você descobre o que faltou na mala numa tarde calma. Use credenciais só de leitura e um destino vazio, para o cluster de treino não mexer no de verdade.
