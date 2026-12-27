> [!definicao]
>
> A **cola** dos comandos `az` mais usados. Troque os nomes em cada um. A explicação completa está em [Azure CLI e PowerShell](/conceitos/azure-cli-e-powershell).

## Quem sou, onde estou

| Quero | Comando |
| --- | --- |
| Entrar | `az login` |
| Ver a assinatura ativa | `az account show --output table` |
| Listar as assinaturas | `az account list --output table` |
| Trocar | `az account set --subscription "NOME"` |
| Definir padrões | `az config set defaults.group=rg-loja-prod defaults.location=brazilsouth` |
| Ajuda | `az vm create --help` |
| Exemplos de uso | `az find "az vm create"` |

## Formatar a saída

| Quero | Use |
| --- | --- |
| Tabela para ler | `--output table` |
| Só o valor, para um script | `--output tsv` |
| Escolher campos | `--query "[].{nome:name, regiao:location}"` |
| Filtrar | `--query "[?location=='brazilsouth'].name"` |
| Não esperar terminar | `--no-wait` |

```bash
IP=$(az vm show -d -g rg-loja-prod -n vm-relatorios --query privateIps -o tsv)
```

## Recursos

| Quero | Comando |
| --- | --- |
| Criar um grupo | `az group create -n rg-teste -l brazilsouth` |
| Listar o que há nele | `az resource list -g rg-teste -o table` |
| Apagar o grupo **e tudo dentro** | `az group delete -n rg-teste` |
| Procurar em todas as assinaturas | `az graph query --graph-query "resources \| summarize count() by type"` |
| Quem mexeu hoje | `az monitor activity-log list -g rg-loja-prod --offset 24h -o table` |
| Travar | `az lock create -n nao-apagar --lock-type CanNotDelete -g rg-loja-prod` |

## Identidade

| Quero | Comando |
| --- | --- |
| Quem tem acesso aqui | `az role assignment list -g rg-loja-prod --include-inherited -o table` |
| Dar um papel | `az role assignment create --role Reader --assignee-object-id ID --assignee-principal-type User --scope ESCOPO` |
| O que um papel permite | `az role definition list --name "Key Vault Secrets User"` |
| Meu ID | `az ad signed-in-user show --query id -o tsv` |
| Um token para testar uma API | `az account get-access-token --resource https://management.azure.com` |

## Computação

| Quero | Comando |
| --- | --- |
| Tamanhos de VM na região | `az vm list-skus -l brazilsouth --size Standard_D2 -o table` |
| Cota usada | `az vm list-usage -l brazilsouth -o table` |
| **Parar de pagar** a VM | `az vm deallocate -g RG -n VM` |
| Rodar um comando sem SSH | `az vm run-command invoke -g RG -n VM --command-id RunShellScript --scripts "uptime"` |
| Entrar no AKS | `az aks get-credentials -g RG -n CLUSTER` |
| Construir a imagem no ACR | `az acr build -r REGISTRO -t loja/api:1.0 .` |
| Logs de um Container App | `az containerapp logs show -g RG -n APP --follow` |
| Logs do App Service | `az webapp log tail -g RG -n APP` |
| Trocar os slots | `az webapp deployment slot swap -g RG -n APP --slot ensaio` |
| Publicar uma Function | `func azure functionapp publish NOME` |

## Dados

| Quero | Comando |
| --- | --- |
| Listar blobs | `az storage blob list --account-name CONTA -c CONTEINER --auth-mode login -o table` |
| Enviar um arquivo | `az storage blob upload --account-name CONTA -c CONTEINER -f arquivo.txt --auth-mode login` |
| Copiar muita coisa | `azcopy copy "./pasta" "https://CONTA.blob.core.windows.net/CONTEINER" --recursive` |
| Ler um segredo | `az keyvault secret show --vault-name COFRE -n NOME --query value -o tsv` |
| Recuperar um segredo apagado | `az keyvault secret recover --vault-name COFRE -n NOME` |
| Mensagens na fila | `az servicebus queue show -g RG --namespace-name NS -n FILA --query countDetails` |

## Rede

| Quero | Comando |
| --- | --- |
| Quem bloqueia? | `az network watcher test-ip-flow -g RG --vm VM --direction Outbound --protocol TCP --local IP:60000 --remote IP:5432` |
| Por onde vai? | `az network watcher show-next-hop -g RG --vm VM --source-ip IP --dest-ip IP` |
| Regras que valem na placa | `az network nic list-effective-nsg -g RG -n NIC` |
| Rotas que valem na placa | `az network nic show-effective-route-table -g RG -n NIC -o table` |
| Entrar por SSH, pelo Bastion | `az network bastion ssh -g RG -n BASTION --target-resource-id ID --auth-type AAD` |

## Antes de apagar

```bash
az account show --query name -o tsv      # é esta assinatura mesmo?
az resource list -g rg-teste -o table    # é só isto?
az group delete -n rg-teste
```

> [!nao] `--yes` no reflexo
>
> Ele tira a pergunta *"tem certeza?"*. Bom em um script de testes. Ruim no terminal em que você também entra em produção.
