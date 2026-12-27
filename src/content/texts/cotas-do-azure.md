> [!definicao]
>
> Uma **cota** é a quantidade máxima de um recurso que a sua assinatura pode ter em uma região. É um freio contra erro, fraude e conta surpresa.

> [!analogia] O limite do cartão
>
> O cartão tem limite mesmo que você tenha dinheiro. Ele protege você de um golpe e o banco de um prejuízo. Precisa gastar mais em dezembro? Você liga **antes**, não na fila do caixa.
>
> E limite aprovado não garante que a loja tenha o produto em estoque.

## Dois erros parecidos, causas diferentes

| Erro | Quer dizer | O que fazer |
| --- | --- | --- |
| `QuotaExceeded` | **Você** chegou ao seu teto | Pedir aumento de cota |
| `SkuNotAvailable` ou `AllocationFailed` | O **Azure** está sem aquela máquina ali, agora | Outra zona, outro tamanho, outra região ou reserva de capacidade |

## Limites que vale conhecer

| Limite | Valor |
| --- | --- |
| Resource groups por assinatura | 980 |
| Tags por recurso ou resource group | 50 |
| Recursos do mesmo tipo em um resource group | 800, com exceções |
| Implantações guardadas no histórico de um resource group | 800 |
| Cadeados (locks) por escopo | 20 |
| Níveis de grupos de gerenciamento | 6, sem contar a raiz e a assinatura |

Uns são **ajustáveis** (vCPU, IPs públicos). Outros são **fixos** e mudam o desenho: quem passa de 980 resource groups precisa de outra assinatura.

## Ver e pedir

```bash
# quanto da cota de computação já foi usado em Brazil South
az vm list-usage --location brazilsouth --output table

# o mesmo para rede
az network list-usages --location brazilsouth --output table
```

No portal: **Quotas** → escolha o serviço → **Request increase**. Pedidos pequenos costumam sair em minutos. Os grandes passam por análise e podem levar dias.

> [!sim] Conta para o pior momento
>
> Durante uma atualização, a versão nova e a antiga existem **ao mesmo tempo**. Um cluster de 10 nós que cria nós extras para atualizar precisa de cota para 12 ou 13. Quem calcula só os 10 descobre o limite no meio da atualização.

> [!nao] Dividir em assinaturas só para fugir da cota
>
> Funciona, mas traz rede, permissão e fatura separadas. Peça o aumento primeiro. Separe assinaturas por ambiente ou por time, que é um motivo que se sustenta.
