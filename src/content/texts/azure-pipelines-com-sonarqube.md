> [!definicao]
>
> No **Azure Pipelines**, a extensão do SonarQube traz três tarefas. **Prepare** liga o gravador, o seu build e os testes acontecem, **Analyze** desliga e envia, e **Publish** mostra o veredito.

> [!analogia] O gravador da palestra
>
> Quem quer gravar a palestra aperta o botão **antes** de o palestrante falar. Apertar no fim grava as palmas. Depois, **para**, salva e manda o arquivo. São três gestos, e a ordem é tudo.

```animacao
gravador-da-palestra-sonar
```

## O arquivo

```yaml azure-pipelines.yml
trigger: [main]
pool: { vmImage: ubuntu-latest }

steps:
  - checkout: self
    fetchDepth: 0

  - task: SonarQubePrepare@9
    inputs:
      SonarQube: sonar              # o nome da conexão de serviço
      scannerMode: cli
      configMode: file              # lê o sonar-project.properties

  - script: |
      npm ci
      npm test
    displayName: Testes

  - task: SonarQubeAnalyze@9
  - task: SonarQubePublish@9
    inputs: { pollingTimeoutSec: '300' }
```

## O modo muda com a linguagem

| `scannerMode` | Para |
| --- | --- |
| `cli` | JavaScript, Python, PHP e a maioria |
| `dotnet` | C# e VB.NET: o Prepare **precisa** vir antes do `dotnet build` |
| `other` | Maven e Gradle: a análise roda junto com a tarefa do build |

No .NET a ordem é obrigatória, porque a análise acontece **durante** a compilação.

## Os preparos

**Uma vez só**

```fluxo
Instale a extensão do SonarQube Server no Azure DevOps
Crie um token no SonarQube
Em Project settings, Service connections, crie a do SonarQube
Cole o endereço e o token, e use o mesmo nome no arquivo
```

Há **duas** extensões parecidas: uma para o Server e outra para o Cloud. Com a errada, as tarefas têm outro nome.

## Reprovar de verdade

O Publish **mostra** o resultado, e a execução continua verde. Para reprovar, peça ao scanner que espere:

```yaml trecho
  - task: SonarQubePrepare@9
    inputs:
      SonarQube: sonar
      scannerMode: cli
      configMode: file
      extraProperties: sonar.qualitygate.wait=true
```

> [!sim] Versões antigas têm data para acabar
>
> As tarefas 7 e 8 estão descontinuadas, e a documentação marca a remoção para **7 de junho de 2027**. Se o seu arquivo termina em `@5`, `@7` ou `@8`, troque agora.

```ramos
Deu errado no Azure
"Prepare task must be run before" -> A ordem das tarefas está trocada
Nada sobre cobertura -> O relatório dos testes não está onde a propriedade diz
Aviso de versão do Java -> A tarefa Analyze escolhe o Java: veja a opção jdkversion
A conexão falha -> O executor do Azure não alcança o servidor
```

Este artigo segue a documentação da extensão. As tarefas não foram executadas em um Azure DevOps de verdade.

> [!atencao] Aperte antes de falar
>
> Prepare, o seu trabalho, Analyze e Publish. Gravador ligado no fim só grava as palmas.
