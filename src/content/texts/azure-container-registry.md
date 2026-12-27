> [!definicao]
>
> O **Azure Container Registry** (ACR) é um **depósito privado de imagens** de contêiner. O pipeline envia, e o AKS, o Container Apps e o App Service buscam.

> [!analogia] O estoque da rede
>
> Cada filial poderia comprar do fornecedor, na rua. Mas ele fecha, atrasa e limita quantidade. A rede mantém um **depósito próprio**: confere a mercadoria na chegada e entrega às lojas por dentro.

```animacao
estoque-da-rede
```

## Os modelos

| | Basic | Standard | Premium |
| --- | --- | --- | --- |
| Preço por mês (dez. 2026) | Cerca de US$ 5 | Cerca de US$ 20 | Cerca de US$ 50 |
| Espaço incluído | 10 GiB | 100 GiB | 500 GiB |
| [Private endpoint](/conceitos/private-endpoint) | Não | Não | Sim |
| Cópia em outras regiões | Não | Não | Sim |

## Criar e dar acesso

```hcl acr.tf
resource "azurerm_container_registry" "loja" {
  name                = "acrlojaprod" # único no mundo, só letras e números
  resource_group_name = azurerm_resource_group.loja.name
  location            = azurerm_resource_group.loja.location
  sku                 = "Standard"
  admin_enabled       = false
}

# quem roda a aplicação só precisa ler
resource "azurerm_role_assignment" "app_le_imagens" {
  scope                = azurerm_container_registry.loja.id
  role_definition_name = "AcrPull"
  principal_id         = azurerm_user_assigned_identity.app.principal_id
}
```

## Construir e enviar

Com Docker na sua máquina:

```bash
az acr login --name acrlojaprod
docker build --platform linux/amd64 -t acrlojaprod.azurecr.io/loja/api:1.4.0 .
docker push acrlojaprod.azurecr.io/loja/api:1.4.0
```

Sem Docker, o **ACR Tasks** constrói na nuvem:

```bash
az acr build --registry acrlojaprod --image loja/api:1.4.0 .
```

> [!atencao] "exec format error"
>
> Você construiu em um Mac com chip Apple (ARM) e rodou em uma máquina Intel ou AMD. Use `--platform linux/amd64`.

## Cópia das imagens públicas

O Docker Hub limita quantas imagens você baixa. O **artifact cache** resolve: o ACR busca uma vez e guarda.

```hcl cache.tf
resource "azurerm_container_registry_cache_rule" "node" {
  name                  = "node-base"
  container_registry_id = azurerm_container_registry.loja.id
  source_repo           = "mcr.microsoft.com/devcontainers/javascript-node"
  target_repo           = "cache/node"
}
```

Para o Docker Hub, é obrigatório cadastrar uma credencial. Para o registro da Microsoft, não.

## Limpar

```bash
az acr run --registry acrlojaprod --cmd "acr purge --filter 'loja/api:.*' --ago 30d --keep 10 --untagged --dry-run" /dev/null
```

Tire o `--dry-run` depois de conferir a lista.

> [!nao] Produção com a tag latest
>
> `latest` é só um nome, e aponta para o que foi enviado por último. Duas máquinas podem rodar coisas diferentes com o mesmo nome. Use a **versão**, ou melhor, o **digest** (`api@sha256:...`), que nunca muda.
