> [!definicao]
>
> O SonarQube aceita achados de **outras ferramentas**. Você roda a ferramenta, ela grava um relatório, e o scanner leva o arquivo junto. Os problemas aparecem na mesma lista, marcados como **externos**.

> [!analogia] O exame de outro laboratório
>
> O seu médico aceita o exame feito em outro laboratório e coloca na **mesma pasta**. Ele lê, comenta e acompanha. Só não pode **mudar o resultado**: para isso, é o outro laboratório que precisa repetir o exame.

```animacao
exame-de-outro-laboratorio-sonar
```

## SARIF: o formato que quase todos falam

**SARIF** é um JSON padronizado para resultados de análise. ESLint, Trivy, Semgrep, Bandit e muitos outros sabem gerar.

```bash
trivy fs --format sarif --output trivy.sarif .
semgrep --sarif --output semgrep.sarif
npx @sonar/scan -Dsonar.sarifReportPaths=trivy.sarif,semgrep.sarif
```

## O JSON próprio, para o seu script

Imagine um script da casa que procura por `TODO` sem dono. Ele grava isto:

```json meus-achados.json
{
  "rules": [
    {
      "id": "todo-sem-dono",
      "name": "TODO sem dono",
      "description": "Todo TODO precisa dizer quem vai fazer.",
      "engineId": "script-da-casa",
      "cleanCodeAttribute": "CONVENTIONAL",
      "impacts": [{ "softwareQuality": "MAINTAINABILITY", "severity": "LOW" }]
    }
  ],
  "issues": [
    {
      "ruleId": "todo-sem-dono",
      "primaryLocation": {
        "message": "Diga quem vai fazer: TODO(nome)",
        "filePath": "src/agenda.js",
        "textRange": { "startLine": 1 }
      }
    }
  ]
}
```

```js src/agenda.js
// TODO: avisar o cliente um dia antes
export function marcar(dia) {
  return { dia, avisado: false }
}
```

```text o que aparece no servidor
src/agenda.js:1  external_script-da-casa:todo-sem-dono  MAINTAINABILITY LOW
    Diga quem vai fazer: TODO(nome)
src/agenda.js:1  javascript:S1135  MAINTAINABILITY INFO
    Complete the task associated to this "TODO" comment.
```

O primeiro é do script, com o nome `external_script-da-casa`. Os outros, se houver, são do próprio SonarQube.

## Leitores prontos

Para algumas ferramentas não é preciso converter nada:

| Ferramenta | Propriedade |
| --- | --- |
| ESLint, em JSON | `sonar.eslint.reportPaths` |
| Ruff | `sonar.python.ruff.reportPaths` |
| Bandit | `sonar.python.bandit.reportPaths` |
| golangci-lint | `sonar.go.golangci-lint.reportPaths` |
| PHPStan | `sonar.php.phpstan.reportPaths` |

## O que o externo não tem

| | Regra do SonarQube | Regra externa |
| --- | --- | --- |
| Aparece na lista | Sim | Sim |
| Conta no quality gate | Sim | Sim |
| Dá para ligar e desligar no perfil | Sim | **Não**: configure na outra ferramenta |
| Explica como corrigir | Sim | Só o que o relatório trouxer |

```ramos
Vale a pena importar?
A ferramenta acha coisas que o SonarQube não acha -> Importe
As duas acham o mesmo -> Escolha uma: achado em dobro irrita
Ela já bloqueia sozinha no CI -> Talvez baste, sem importar
```

> [!nao] Arquivo que não existe
>
> Se o caminho do relatório estiver errado, a análise segue e avisa no log. Você só descobre se ler, ou quando sentir falta dos achados.

> [!atencao] Mesma pasta, outro laboratório
>
> O SonarQube junta os exames. Quem muda o resultado é quem fez.
