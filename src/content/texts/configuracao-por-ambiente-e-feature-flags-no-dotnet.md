> [!definicao]
>
> **Configuração por ambiente** é o mesmo programa se comportar diferente no teste e na produção, sem compilar de novo. Uma **feature flag** é um interruptor: a novidade já está no ar, **desligada**, e você a liga quando quiser, para quem quiser.

> [!analogia] A luz da vitrine nova
>
> A vitrine foi montada na terça, com a **luz apagada**. Ninguém viu. Na sexta, às dez, o dono aperta o interruptor. Um curto? Aperta de novo, e a loja segue aberta. Ninguém precisou desmontar vitrine às pressas, com gente na porta.

```animacao
luz-da-vitrine-cs
```

## Quem manda em quem

**Do mais fraco ao mais forte**

```fluxo
appsettings.json -> appsettings.Production.json -> Variáveis de ambiente -> Linha de comando
```

O nome do ambiente vem de `ASPNETCORE_ENVIRONMENT`. Sem ela, é `Production`. Evite este código:

```csharp trecho
if (app.Environment.IsProduction()) CobrarDeVerdade(); else FingirCobranca();   // ✘
```

O caminho da produção só é testado **em produção**. Prefira uma opção com nome, como `Pagamento:Modo`.

## Um interruptor

```csharp Program.cs
using Microsoft.FeatureManagement;
using Microsoft.FeatureManagement.AspNetCore;
using Microsoft.FeatureManagement.FeatureFilters;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddFeatureManagement().WithTargeting<QuemEsta>();
builder.Services.AddHttpContextAccessor();
var app = builder.Build();

app.MapGet("/total", async (IVariantFeatureManager chaves) =>
    await chaves.IsEnabledAsync("FreteNovo") ? "frete novo: R$ 8" : "frete antigo: R$ 12");

app.MapGet("/relatorio", () => "relatório").WithFeatureGate("Relatorio");    // desligado: 404
app.Run();

class QuemEsta(IHttpContextAccessor http) : ITargetingContextAccessor
{
    public ValueTask<TargetingContext> GetContextAsync() =>
        new(new TargetingContext { UserId = http.HttpContext?.Request.Query["cliente"] });   // na vida real, do login
}
```

```json appsettings.json
{
  "feature_management": {
    "feature_flags": [
      { "id": "Relatorio", "enabled": false },
      { "id": "FreteNovo", "enabled": true, "conditions": { "client_filters": [
        { "name": "Microsoft.Targeting", "parameters": { "Audience": {
          "Users": [ "ana" ],
          "DefaultRolloutPercentage": 20
        } } }
      ] } }
    ]
  }
}
```

```bash
curl -s "localhost:5000/total?cliente=ana"; echo "  (ana, sempre)"
curl -s -o /dev/null -w "relatório: %{http_code}\n" localhost:5000/relatorio
echo "entre mil clientes:"
curl -s "localhost:5000/total?cliente=c[1-1000]" -w '\n' | sort | uniq -c
echo "o mesmo cliente, três vezes:"
curl -s "localhost:5000/total?cliente=c7&vez=[1-3]" -w '\n'
```

```text saída
frete novo: R$ 8  (ana, sempre)
relatório: 404
entre mil clientes:
    813 frete antigo: R$ 12
    187 frete novo: R$ 8
o mesmo cliente, três vezes:
frete antigo: R$ 12
frete antigo: R$ 12
frete antigo: R$ 12
```

Perto de 20%, como pedido. E o **mesmo cliente** recebe sempre a mesma resposta: a escolha vem do nome dele, e não de um sorteio a cada clique. Uma tela que muda a cada visita parece defeito.

## Subir aos poucos

**Uma semana tranquila**

```fluxo
Só a equipe -> 5% -> Olhe erros e vendas -> 25% -> 100% -> Apague o interruptor
```

O valor está em poder **voltar** em segundos, sem publicar nada.

## Mudar sem reiniciar

O `appsettings.json` é relido quando muda. Com variáveis de ambiente, não: precisa religar. Para trocar com a API no ar, em várias cópias, use um serviço: Azure App Configuration, LaunchDarkly, Unleash ou uma tabela com cache.

## Quatro tipos, quatro prazos

| Interruptor | Vive |
| --- | --- |
| De lançamento | Dias ou semanas |
| De experiência, para comparar duas versões | Semanas |
| De emergência, para desligar algo pesado | Para sempre |
| De permissão, por plano do cliente | Para sempre. E talvez seja **regra de negócio**, e não flag |

> [!nao] Teste os dois lados
>
> Enquanto o interruptor existir, há **duas** versões do programa. Cada uma precisa de teste. Com dez interruptores, são mais de mil combinações: outro motivo para apagar os velhos.

> [!atencao] O interruptor esquecido
>
> Crie, junto dele, a tarefa de apagá-lo, com data. Há um caso famoso, de 2012, em que um código antigo foi religado por engano em uma corretora e custou centenas de milhões de dólares em menos de uma hora.
