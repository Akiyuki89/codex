> [!definicao]
>
> **Bloquear o merge** precisa de duas peças. A execução do CI tem que **falhar** quando o portão reprova. E o repositório tem que **exigir** que aquela execução passe. Falta uma, e o vermelho vira enfeite.

> [!analogia] O alarme e a tranca
>
> O alarme da loja apita quando alguém sai com a roupa sem pagar. Se a porta continua **aberta**, a pessoa sai apitando. Se há tranca e o alarme está **mudo**, ninguém sabe quando fechar. Loja protegida tem os **dois ligados um no outro**.

```animacao
alarme-e-tranca-sonar
```

## Peça 1: falhar

```properties sonar-project.properties
sonar.qualitygate.wait=true
```

Ou `waitForQualityGate abortPipeline: true`, no Jenkins.

## Peça 2: exigir

| Onde | Caminho |
| --- | --- |
| GitHub | Settings, Rules, Rulesets: exija o *status check* com o nome do trabalho |
| GitLab | Settings, Merge requests: *Pipelines must succeed* |
| Azure DevOps | Branch policies: *Build validation* |

No GitHub, o nome só aparece na lista **depois** de a execução ter rodado uma vez. Com o arquivo deste curso, é `sonar`.

Com o GitHub CLI, dá para deixar no Git como a regra foi criada:

```bash
gh api -X POST repos/oficina/site/rulesets --input regra.json
```

```json regra.json
{
  "name": "qualidade na principal",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "rules": [
    { "type": "pull_request", "parameters": {
        "required_approving_review_count": 1,
        "dismiss_stale_reviews_on_push": true,
        "require_code_owner_review": false,
        "require_last_push_approval": false,
        "required_review_thread_resolution": false } },
    { "type": "required_status_checks", "parameters": {
        "strict_required_status_checks_policy": true,
        "required_status_checks": [{ "context": "sonar" }] } }
  ]
}
```

Esse comando muda um repositório de verdade, e por isso não foi executado aqui.

## Na edição gratuita

Não há veredito **antes** do merge. Então o que se bloqueia é o passo seguinte:

**Bloquear a entrega, e não o merge**

```fluxo
O merge entra na principal
O CI analisa a principal e espera o veredito
Reprovou: a publicação não roda
O time conserta, e a próxima análise libera
```

```yaml trecho
  publicar:
    needs: sonar        # só roda se a análise passou
```

Para o usuário final o efeito é parecido: código reprovado não chega até ele.

## A saída de emergência

O sistema caiu, a correção está pronta, e o portão reclama de uma variável. Precisa haver um jeito **oficial** de passar: um administrador pode contornar a regra, e isso fica registrado. Sem saída oficial, as pessoas inventam uma, e essa não deixa rastro.

```ramos
Quando ligar o bloqueio?
Primeiro mês -> Não: só avise
O portão já passa em 9 de cada 10 vezes -> Ligue
Ele reprova todo dia -> Conserte as regras antes
Há um serviço essencial parado -> Use a saída de emergência, e escreva por quê
```

> [!nao] Um nome trocado destranca tudo
>
> Renomear o trabalho de `sonar` para `qualidade` faz o GitHub esperar para sempre por um `sonar` que não vem, ou, sem a exigência, deixar passar. Ao mudar nomes no CI, confira a regra.

> [!atencao] Alarme ligado na tranca
>
> O CI apita, e o repositório tranca. Sozinho, cada um é só barulho ou só porta.
