## Entrar

| Comando | Faz |
| --- | --- |
| `argocd admin initial-password -n argocd` | mostra a senha sorteada |
| `argocd login ENDERECO --username admin` | entra |
| `argocd login ENDERECO --sso` | entra pela conta da empresa |
| `argocd account update-password` | troca a senha |
| `argocd context` | mostra os servidores conhecidos |
| `argocd version` | versão da CLI e do servidor |

## Aplicações

| Comando | Faz |
| --- | --- |
| `argocd app list` | lista |
| `argocd app get APP` | estado e recursos |
| `argocd app get APP --refresh` | relê o Git agora |
| `argocd app get APP --hard-refresh` | relê e refaz os manifestos |
| `argocd app diff APP` | diferença entre Git e cluster |
| `argocd app manifests APP` | o YAML final |
| `argocd app sync APP` | sincroniza |
| `argocd app sync APP --dry-run` | ensaia |
| `argocd app sync APP --prune` | sincroniza e poda |
| `argocd app wait APP --health` | espera ficar saudável |
| `argocd app history APP` | versões aplicadas |
| `argocd app rollback APP ID` | volta (com o automático desligado) |
| `argocd app terminate-op APP` | solta um sync preso |
| `argocd app logs APP` | log dos pods |
| `argocd app delete APP` | apaga com os recursos |
| `argocd app delete APP --cascade=false` | apaga só a ficha |

## Repositórios, clusters, projetos

| Comando | Faz |
| --- | --- |
| `argocd repo add URL --username U --password S` | cadastra repositório |
| `argocd repo list` | lista e testa |
| `argocd cluster add CONTEXTO --name NOME` | cadastra cluster |
| `argocd cluster list` | lista clusters |
| `argocd proj list` | lista projetos |
| `argocd proj get PROJETO` | mostra a cerca |
| `argocd appset generate ARQUIVO` | mostra o que o molde geraria |
| `argocd admin settings rbac can PAPEL ACAO TIPO ALVO --policy-file ARQ` | testa permissão |
| `argocd admin export -n argocd` | cópia de segurança |

## A ficha

```yaml aplicacao.yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: loja-producao
  namespace: argocd
  finalizers:
    - resources-finalizer.argocd.argoproj.io
spec:
  project: default
  source:
    repoURL: http://gitea.git.svc/loja/entregas.git
    targetRevision: main
    path: loja/producao
  destination:
    server: https://kubernetes.default.svc
    namespace: loja-producao
  syncPolicy:
    automated:
      prune: false
      selfHeal: true
    syncOptions:
      - CreateNamespace=true
      - RespectIgnoreDifferences=true
    retry:
      limit: 3
      backoff:
        duration: 10s
        factor: 2
        maxDuration: 2m
  ignoreDifferences:
    - group: apps
      kind: Deployment
      jsonPointers:
        - /spec/replicas
```

## As etiquetas

| Sync | Quer dizer | Faça |
| --- | --- | --- |
| `Synced` | igual ao Git | nada |
| `OutOfSync` | diferente do Git | `diff`, depois `sync` |
| `Unknown` | não conseguiu ler | veja `ComparisonError` |

| Health | Quer dizer | Faça |
| --- | --- | --- |
| `Healthy` | de pé | nada |
| `Progressing` | a caminho | espere; se durar, olhe os pods |
| `Degraded` | com defeito | `describe` e `logs` do pod |
| `Suspended` | em pausa | alguém precisa decidir |
| `Missing` | não existe no cluster | sincronize |

## Anotações

| Anotação | Faz |
| --- | --- |
| `argocd.argoproj.io/sync-wave: "1"` | ordem dentro do sync |
| `argocd.argoproj.io/hook: PreSync` | roda antes (também `Sync`, `PostSync`, `SyncFail`) |
| `argocd.argoproj.io/hook-delete-policy: HookSucceeded` | limpa a tarefa que deu certo |
| `argocd.argoproj.io/sync-options: Prune=false` | nunca podar este recurso |
| `argocd.argoproj.io/manifest-generate-paths: .` | só reage a mudanças na pasta |
| `notifications.argoproj.io/subscribe.GATILHO.SERVICO: DESTINO` | inscreve num aviso |

## Geradores

| Gerador | Uma aplicação para cada |
| --- | --- |
| `list` | item escrito |
| `git` + `directories` | pasta |
| `git` + `files` | arquivo |
| `clusters` | cluster cadastrado |
| `pullRequest` | pull request aberto |
| `matrix` | par de dois geradores |

## Argo Rollouts

| Comando | Faz |
| --- | --- |
| `kubectl argo rollouts get rollout NOME --watch` | acompanha |
| `kubectl argo rollouts promote NOME` | passa à próxima etapa |
| `kubectl argo rollouts promote NOME --full` | pula o resto das etapas |
| `kubectl argo rollouts abort NOME` | volta o tráfego à versão estável |
| `kubectl argo rollouts retry rollout NOME` | tenta de novo depois de abortar |

## Antes de ir para produção

- [ ] Cada recurso tem um dono só.
- [ ] `prune` ligado depois de conferir a lista.
- [ ] Produção aponta para digest, não para tag.
- [ ] Projeto próprio, com destinos limitados.
- [ ] Nenhuma senha aberta no Git.
- [ ] O CI monta os manifestos antes do merge.
- [ ] Alguém recebe aviso de falha.
- [ ] A volta foi treinada, com o banco em mente.
