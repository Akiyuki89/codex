> [!definicao]
>
> O **Azure** é a nuvem da Microsoft, e trata o .NET como alguém da casa. Há vários lugares para pôr uma API. O **App Service** recebe a sua pasta publicada, e cuida do resto: máquina, HTTPS, atualização. O **Container Apps** recebe uma imagem.

> [!analogia] Morar em hotel, flat ou casa
>
> No **hotel**, você traz a mala e dorme: App Service. No **flat**, traz os seus móveis, e a portaria é do prédio: Container Apps. Na **casa**, faz tudo, do jardim ao telhado: máquina virtual. Paga-se com dinheiro, ou com o fim de semana.

```animacao
hotel-flat-e-casa-cs
```

## Qual deles

```ramos
O que você tem na mão?
Uma API, e quer dormir tranquilo -> App Service
Uma imagem, com tráfego que vai e volta -> Container Apps
Funções pequenas, disparadas por eventos -> Azure Functions
Dezenas de serviços e equipe de plataforma -> AKS, o Kubernetes deles
```

## App Service, do zero

```bash terminal
az login
az group create --name lavanderia --location brazilsouth
az appservice plan create --name plano --resource-group lavanderia --sku B1 --is-linux
az webapp create --name lavanderia-api --resource-group lavanderia --plan plano --runtime "DOTNETCORE:10.0"

dotnet publish -o saida
(cd saida && zip -qr ../saida.zip .)
az webapp deploy --name lavanderia-api --resource-group lavanderia --src-path saida.zip --type zip
```

O endereço já nasce com HTTPS. Antes de copiar a linha do `--runtime`, confira os nomes do momento com `az webapp list-runtimes --os linux`.

## Configuração

```bash terminal
az webapp config appsettings set --name lavanderia-api --resource-group lavanderia \
  --settings Loja__LimiteDePecas=50
```

Cada uma vira uma variável de ambiente, e a API **reinicia**. Para segredos, guarde no **Key Vault** e ponha só a referência:

```text
@Microsoft.KeyVault(SecretUri=https://cofre-da-loja.vault.azure.net/secrets/ChavePix)
```

## Sem senha nenhuma

Com **identidade gerenciada**, o próprio Azure prova quem é a sua API. O banco a aceita, e não há senha para vazar:

```bash terminal
az webapp identity assign --name lavanderia-api --resource-group lavanderia
```

```csharp trecho
builder.Services.AddAzureClients(a =>
{
    a.UseCredential(new DefaultAzureCredential());              // na sua máquina, usa o seu az login
    a.AddBlobServiceClient(new Uri("https://arquivosdaloja.blob.core.windows.net"));
});
```

No SQL do Azure, o texto de conexão fica `Server=…;Database=…;Authentication=Active Directory Default`. Repare: nenhuma senha.

## Trocar a versão sem parar

No plano Standard ou acima, existem os **slots**: uma segunda cópia, com endereço próprio.

**Troca por slot**

```fluxo
Publique no slot "ensaio" -> Confira -> Aqueça -> Troque os dois de lugar -> Deu errado? Troque de volta
```

A troca é só de **endereço**, e acontece em segundos. Marque as configurações que não devem viajar, como a do banco de testes, como *slot setting*.

## Container Apps

```bash terminal
az containerapp up --name lavanderia --resource-group lavanderia \
  --image ghcr.io/minha-loja/api:9c1f2e7 --ingress external --target-port 8080
```

Ele escala conforme os pedidos, e pode ir até **zero**: sem visitas, sem cobrança de processamento. O primeiro visitante depois disso espera a API ligar.

## Olhar por dentro

O **Application Insights** recebe o que o OpenTelemetry manda. O pacote `Azure.Monitor.OpenTelemetry.AspNetCore` resolve com uma linha: `AddOpenTelemetry().UseAzureMonitor()`.

> [!nao] Preço muda
>
> Consulte a calculadora oficial antes de decidir, com a região certa, e crie um **alerta de orçamento** no primeiro dia. Quase toda história triste de nuvem começa com um teste esquecido ligado.

> [!atencao] Always On
>
> Nos planos pagos do App Service, ligue essa opção. Sem ela, a API dorme depois de um tempo parada, e as tarefas em segundo plano param junto.
