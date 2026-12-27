> [!definicao]
>
> O **Azure Pipelines** executa a automação descrita em um arquivo YAML: testar, construir e publicar.

> [!analogia] Linha de montagem com inspetor
>
> O carro passa por **estações** na ordem. Antes de sair para a rua, um **inspetor** assina. E o carro testado é **o mesmo** que é entregue, e não outro igual feito depois.

```animacao
inspetor-na-saida
```

## Um pipeline completo

```yaml azure-pipelines.yml
trigger:
  branches: { include: [main] }
pr:
  branches: { include: [main] }

pool:
  vmImage: ubuntu-latest

stages:
  - stage: Construir
    jobs:
      - job: app
        steps:
          - task: NodeTool@0
            inputs: { versionSpec: "24.x" }
          - script: |
              npm ci
              npm test
              npm run build
              npm prune --omit=dev
            displayName: Testar e construir
          - task: ArchiveFiles@2
            inputs:
              rootFolderOrFile: $(System.DefaultWorkingDirectory)
              includeRootFolder: false
              archiveFile: $(Build.ArtifactStagingDirectory)/app.zip
          - publish: $(Build.ArtifactStagingDirectory)/app.zip
            artifact: app

  - stage: Producao
    dependsOn: Construir
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
    jobs:
      - deployment: publicar
        environment: producao # aqui moram as aprovações
        strategy:
          runOnce:
            deploy:
              steps:
                - task: AzureWebApp@1
                  inputs:
                    azureSubscription: azure-producao # a service connection
                    appType: webAppLinux
                    appName: app-loja-prod
                    deployToSlotOrASE: true
                    resourceGroupName: rg-loja-prod
                    slotName: ensaio
                    package: $(Pipeline.Workspace)/app/app.zip
                - script: curl --fail --retry 10 --retry-all-errors https://app-loja-prod-ensaio.azurewebsites.net/saude
                  displayName: Conferir o ensaio
                - task: AzureAppServiceManage@0
                  inputs:
                    azureSubscription: azure-producao
                    Action: Swap Slots
                    WebAppName: app-loja-prod
                    ResourceGroupName: rg-loja-prod
                    SourceSlot: ensaio
```

O pacote `app.zip` é feito **uma vez** e atravessa os estágios.

## Quem aprova

No portal, em **Environments → producao → Approvals and checks**, defina quem aprova, em que horário pode publicar e se só a `main` tem acesso. Como isso fica **fora do YAML**, ninguém retira a aprovação em um pull request.

## A conexão com o Azure

Crie a *service connection* com **workload identity federation**. Não há senha para vencer.

> [!atencao] O emissor antigo tem prazo
>
> Conexões federadas criadas com o emissor `vstoken.dev.azure.com` precisam mudar para o emissor do **Entra ID** até **1º de julho de 2027**. O portal mostra um aviso com o botão de conversão.

## Repetir sem copiar

```yaml modelos/testar.yml
parameters:
  - name: versao
    type: string
    default: "24.x"

steps:
  - task: NodeTool@0
    inputs: { versionSpec: "${{ parameters.versao }}" }
  - script: npm ci && npm test
```

```yaml uso.yml
steps:
  - template: modelos/testar.yml
    parameters: { versao: "26.x" }
```

| Sintaxe | Quando é calculada |
| --- | --- |
| `${{ }}` | Ao **montar** o YAML |
| `$(nome)` | Pouco antes do passo |
| `$[ ]` | Durante a execução |

> [!nao] Deploy a partir do seu computador
>
> *"É só desta vez."* Ninguém sabe qual versão está no ar nem como voltar. Se o pipeline demora demais para uma emergência, o defeito é **do pipeline**.
