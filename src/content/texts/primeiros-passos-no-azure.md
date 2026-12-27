> [!definicao]
>
> O **Portal do Azure** (`portal.azure.com`) é o painel da nuvem no navegador. É ótimo para **aprender e olhar**. Para criar coisas de verdade, use código, como o Terraform.

> [!analogia] A casa nova
>
> Você recebeu as chaves. Antes de comprar o sofá, faz três coisas: **troca a fechadura** (MFA), **liga o alarme** (orçamento) e descobre onde fica o **registro da água** (como apagar tudo).

```animacao
registro-da-agua
```

## O que a conta gratuita dá

| O quê | Por quanto tempo |
| --- | --- |
| 200 dólares de crédito, na sua moeda | 30 dias. O que sobrar se perde |
| Quantidades mensais de serviços populares | 12 meses |
| Um grupo de serviços com cota pequena | Sempre |

> [!atencao] "Gratuito" tem letra miúda
>
> O gratuito vale para **tamanhos específicos**. Uma VM pequena da lista não custa nada; a do lado custa. No Portal, crie a partir da página **Free services** e confira o preço na última tela antes de confirmar.

## Os quatro primeiros passos

1. **MFA.** A Microsoft exige verificação em duas etapas para criar, mudar ou apagar recursos, no Portal e também pela CLI e pelo Terraform. Use um aplicativo autenticador ou uma passkey.
2. **Orçamento.** Portal → **Cost Management** → **Budgets** → **Add**. Coloque um valor pequeno e avisos em 50%, 80% e 100%, inclusive para o gasto **previsto**.
3. **Um resource group de estudo.** Tudo o que você testar vai para dentro dele.
4. **Uma segunda conta administradora**, guardada em local seguro, para o dia em que você perder o celular.

> [!nao] Confiar que o orçamento corta
>
> O orçamento **só avisa**, e com horas de atraso. O gasto continua. Para cortar de verdade, é preciso ligar o aviso a uma automação, ou apagar o recurso.

## Conhecendo o Portal

| Onde | Para quê |
| --- | --- |
| Barra de busca no topo | O jeito mais rápido de achar qualquer serviço |
| **Resource groups** | Ver o que existe, agrupado |
| **Cost analysis** | Descobrir quem está gastando |
| **Activity log** | Saber quem fez o quê e quando |
| Ícone `>_` | Abrir o **Cloud Shell** |

O **Cloud Shell** é um terminal no navegador que já vem com `az`, `terraform`, `kubectl` e `git`, e já está logado na sua conta. É perfeito para estudar sem instalar nada.

## Seu primeiro recurso, do nascimento ao fim

```bash
# 1. uma caixa para guardar os estudos
az group create --name rg-estudos --location brazilsouth

# 2. algo dentro dela (o nome precisa ser único no mundo)
az storage account create --name stestudos4821 --resource-group rg-estudos --sku Standard_LRS

# 3. olhar
az resource list --resource-group rg-estudos --output table

# 4. apagar a caixa inteira, com tudo dentro
az group delete --name rg-estudos --yes
```

> [!sim] Aprenda o passo 4 primeiro
>
> Quase toda história de conta surpresa começa com *"eu esqueci ligado"*. Terminou de estudar? Apague o grupo.
