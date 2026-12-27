> [!definicao]
>
> A arquitetura de **três camadas** separa quem **recebe** (borda), quem **decide** (aplicação) e quem **guarda** (dados). Cada camada só fala com a vizinha.

> [!analogia] Joalheria
>
> A **vitrine** todo mundo vê. No **balcão**, um atendente confere e decide. O **cofre** fica nos fundos, e o cliente nem sabe onde. Ninguém vai da rua ao cofre.

```animacao
joalheria
```

## O desenho

```fluxo
Front Door com WAF: a única porta para a rua
App Service ou Container Apps, em três zonas
Redis para o que se repete
PostgreSQL com cópia em outra zona
Key Vault, Storage e logs ao redor
```

| Escolha | Porque |
| --- | --- |
| **Front Door** | TLS, cache, WAF e proteção na borda |
| **App Service** ou **Container Apps** | Sem servidor para cuidar |
| **PostgreSQL flexível** | *Zone redundant*, com backup próprio |
| **Managed Redis** | Alivia o banco |
| **Identidade gerenciada** | Nenhuma senha no caminho |
| **Private endpoints** | Dados sem endereço público |

## Decisões que se paga caro para mudar

- **Sessão fora da aplicação**, no Redis ou em um token. Senão, não dá para ter duas instâncias.
- **Arquivos no Blob**, nunca no disco do servidor.
- **Tarefas longas em uma [fila](/conceitos/azure-service-bus)**: a pessoa não espera o PDF.
- **Migração do banco** compatível com a versão anterior, para poder voltar.

## Quanto custa?

A ordem de grandeza na Brazil South (dez. 2026), sem descontos, tráfego nem disco:

| Peça | Por mês |
| --- | --- |
| Front Door Standard | US$ 35 |
| App Service P0v3, 3 instâncias | US$ 243 |
| PostgreSQL de 2 vCPUs, com cópia em outra zona | US$ 350 |
| Managed Redis B1, com réplica | US$ 66 |
| Quatro private endpoints | US$ 29 |

```ramos
O que tirar em um projeto pequeno?
Quase sem tráfego -> Uma instância e banco B1ms, por menos de US$ 60
Só leitura e páginas -> Site estático e uma Function
Loja que vende -> O desenho completo
```

> [!atencao] A porta dos fundos
>
> O Front Door protege, mas o endereço `*.azurewebsites.net` continua **aberto**, e o atacante vai direto. Aceite só tráfego do **seu** Front Door, com *private link* ou com restrição pelo cabeçalho `X-Azure-FDID`.

> [!sim] Comece aqui
>
> Uma aplicação bem dividida por dentro, com esse desenho, atende milhões de acessos. [Microsserviços](/conceitos/microsservicos-e-serverless-no-azure) resolvem um problema de **times**, e não de tráfego.
