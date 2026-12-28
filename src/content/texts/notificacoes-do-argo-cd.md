> [!definicao]
>
> As **notificações** do Argo CD são **mensagens automáticas** quando algo acontece com uma aplicação: publicou, falhou, ficou doente. O controlador delas já vem na instalação.

> [!analogia] A campainha do forno
>
> Ninguém fica parado na frente do forno por quarenta minutos. Você ajusta a **campainha** e vai cuidar da vida. Ela toca quando fica pronto, e toca diferente se queimar. Só não a programe para tocar a cada minuto: em uma hora, ninguém mais a escuta.

```animacao
campainha-do-forno-argocd
```

## As três peças

| Peça | Pergunta | Chave no ConfigMap |
| --- | --- | --- |
| Serviço | para onde vai? | `service.slack`, `service.email`, `service.webhook.nome` |
| Modelo | o que diz? | `template.nome` |
| Gatilho | quando toca? | `trigger.nome` |

Elas moram no ConfigMap `argocd-notifications-cm`. As senhas ficam no Secret `argocd-notifications-secret`, e o ConfigMap as chama com um cifrão.

## Um aviso no Slack

Existe um **catálogo** pronto, com gatilhos e textos para os casos comuns:

```bash
kubectl apply -n argocd --server-side --force-conflicts \
  -f https://raw.githubusercontent.com/argoproj/argo-cd/v3.6.7/notifications_catalog/install.yaml
```

Crie um aplicativo no Slack com a permissão `chat:write`, convide-o para o canal e guarde o token. Depois, ligue o serviço:

```bash
kubectl patch secret argocd-notifications-secret -n argocd --type merge \
  -p '{"stringData":{"slack-token":"COLE-O-TOKEN"}}'
kubectl patch configmap argocd-notifications-cm -n argocd --type merge \
  -p '{"data":{"service.slack":"token: $slack-token"}}'
```

E inscreva a aplicação:

```yaml
metadata:
  annotations:
    notifications.argoproj.io/subscribe.on-sync-failed.slack: entregas
    notifications.argoproj.io/subscribe.on-health-degraded.slack: entregas
```

Leia a anotação da esquerda para a direita: **inscreva** no gatilho `on-sync-failed`, pelo `slack`, no canal `entregas`.

## Os gatilhos prontos

| Gatilho | Toca quando |
| --- | --- |
| `on-sync-failed` | o sync falhou |
| `on-health-degraded` | a aplicação adoeceu |
| `on-sync-status-unknown` | ele não consegue ler o Git |
| `on-deployed` | sincronizou **e** ficou saudável, uma vez por commit |
| `on-sync-succeeded` | o sync terminou bem |

## Escrever o resultado no commit

Este aviso não apita em lugar nenhum. Ele põe um selo **ao lado do commit**, no Git. Usamos o serviço genérico, `webhook`, que faz qualquer chamada HTTP:

```yaml argocd-notifications-cm.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: argocd-notifications-cm
  namespace: argocd
data:
  service.webhook.gitea: |
    url: http://gitea.git.svc/api/v1
    headers:
      - name: Content-Type
        value: application/json
      - name: Authorization
        value: token $gitea-token
  template.selo-no-commit: |
    webhook:
      gitea:
        method: POST
        path: /repos/loja/entregas/statuses/{{.app.status.operationState.syncResult.revision}}
        body: |
          {
            "context": "argocd/{{.app.metadata.name}}",
            "state": "success",
            "description": "Publicado e saudável"
          }
  trigger.publicou: |
    - when: app.status?.operationState.phase in ['Succeeded'] and app.status.health.status == 'Healthy'
      oncePer: app.status?.operationState.syncResult.revision
      send: [selo-no-commit]
```

Inscrição, com o nome do nosso serviço:

```bash
kubectl annotate application vitrine -n argocd \
  notifications.argoproj.io/subscribe.publicou.gitea=""
```

No próximo sync bem-sucedido, abra o commit na tela do Git. Ao lado dele aparece um selo verde com o nome `argocd/vitrine` e o texto “Publicado e saudável”. Se não aparecer, o log do controlador de notificações diz o motivo.

## Não tocar mil vezes

O `oncePer` diz: **uma vez por valor disto**. Aqui, uma vez por commit. Sem ele, uma aplicação que oscila entre `Progressing` e `Healthy` manda a mesma mensagem a cada oscilação.

## Inscrever todo mundo

Dá para pôr a anotação no [AppProject](/conceitos/appproject): vale para todas as aplicações dele. E, no molde de um [ApplicationSet](/conceitos/applicationset), cada aplicação nasce inscrita.

> [!sim] Falha no canal do time, com o link
>
> A mensagem deve dizer qual aplicação, em qual ambiente, e trazer o endereço da tela. Quem lê já clica.

> [!nao] Um canal com tudo de todos
>
> Trezentas mensagens de sucesso por dia escondem a única de falha.

> [!atencao] Não chegou?
>
> Olhe o log do `argocd-notifications-controller`: ele registra cada tentativa e o motivo. As causas campeãs são o token errado, o robô que não foi convidado para o canal e a anotação com o nome do gatilho trocado. Nesse último caso não há erro nenhum, só silêncio.
