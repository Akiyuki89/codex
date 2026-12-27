> [!definicao]
>
> Diagnosticar é **reduzir o espaço** onde o problema pode estar, uma pergunta de cada vez, sem mudar três coisas ao mesmo tempo.

> [!analogia] Vinte perguntas
>
> *"É um animal? Voa?"* Cada resposta elimina metade do mundo. Chutar *"é o pinguim?"* logo de cara só dá certo uma vez em mil.

```animacao
vinte-perguntas
```

## As cinco perguntas

```fluxo
1. O que mudou? Publicação, configuração, certificado
2. Quem sente? Todos, uma região, um cliente
3. É o Azure? Service Health e Resource Health
4. Onde está? Borda, aplicação, banco ou terceiros
5. Dá para voltar agora?
```

**O que mudou no Azure?**

```kql o-que-mudou.kql
AzureActivity
| where TimeGenerated > ago(3h)
| where OperationNameValue endswith "/write" or OperationNameValue endswith "/delete"
| where ActivityStatusValue == "Success"
| project TimeGenerated, Caller, OperationNameValue, _ResourceId
| order by TimeGenerated desc
```

**Onde está o tempo?**

```kql onde-esta.kql
AppDependencies
| where TimeGenerated > ago(30m)
| summarize chamadas = count(), falhas = countif(Success == false), p95 = percentile(DurationMs, 95) by Target, DependencyType
| order by p95 desc
```

## O código aponta o lugar

| Código | Quem fala | Olhe |
| --- | --- | --- |
| **401** | Não sei quem você é | Token vencido, `audience` errada |
| **403** | Sei quem é, e não pode | Papel, firewall do serviço, WAF |
| **429** | Devagar | Limite do serviço ou da sua política |
| **500** | O seu código quebrou | *Failures* no Application Insights |
| **502** | O balanceador não achou ninguém | Sonda de saúde, porta |
| **503** | Sem capacidade ou parado | Escala, aplicação reiniciando |
| **504** | Demorou demais | Dependência lenta |

## Erros famosos do Azure

| Mensagem | Significa |
| --- | --- |
| `AuthorizationFailed` | Falta papel **neste** escopo, ou ele acabou de ser dado |
| `RequestDisallowedByPolicy` | Uma [Azure Policy](/conceitos/azure-policy) barrou; o nome está na mensagem |
| `QuotaExceeded` | [Cota](/conceitos/cotas-do-azure) da região |
| `SkuNotAvailable`, `AllocationFailed` | Falta máquina desse tamanho ali |
| `ScopeLocked` | Há uma [trava](/conceitos/tags-e-locks-no-azure) no recurso |
| `MissingSubscriptionRegistration` | O serviço não está registrado na assinatura |

> [!atencao] Reiniciar primeiro, perguntar depois
>
> Reiniciar às vezes resolve e **sempre apaga a prova**. Antes, guarde os logs e um retrato do processo. Se resolver sem explicação, vai voltar, e na pior hora.

> [!sim] O portal ajuda
>
> Todo recurso tem **Diagnose and solve problems**. Ele roda testes prontos e muitas vezes já dá a causa, sobretudo em App Service, AKS e VMs.

## Depois

Escreva em uma página: o que aconteceu, quando, o que fez voltar e **o que vai mudar**. Sem nomes de culpados. O objetivo é que o próximo não aconteça igual.
