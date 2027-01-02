> [!definicao]
>
> Um **webhook** é uma chamada ao contrário: em vez de você perguntar ao serviço de pagamento "já pagaram?", **ele** faz um POST na sua API quando o dinheiro cai. O endereço é público. Por isso é preciso provar que foi mesmo ele.

> [!analogia] A carta com lacre
>
> Chega uma carta: "pode liberar a mercadoria, assinado, o banco". Qualquer um escreve isso. Antigamente, fechava-se com **cera e um carimbo** que só o banco tinha. Lacre errado, ou rompido: **não vale**. Carta com data do mês passado também não, porque alguém pode ter guardado uma antiga para usar de novo.

```animacao
carta-com-lacre-cs
```

## Receber

```csharp Program.cs
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
var app = builder.Build();

var segredo = Encoding.UTF8.GetBytes("combinado-so-entre-nos");   // em produção, do cofre de segredos
var recebidos = new HashSet<string>();                            // em produção, uma tabela com chave única

app.MapPost("/webhooks/pagamentos", async (HttpRequest r) =>
{
    using var memoria = new MemoryStream();
    await r.Body.CopyToAsync(memoria);                            // os bytes como vieram, sem passar por JSON
    var corpo = memoria.ToArray();

    var id = r.Headers["webhook-id"].ToString();
    var hora = r.Headers["webhook-timestamp"].ToString();
    var assinatura = r.Headers["webhook-signature"].ToString();

    byte[] assinado = [.. Encoding.UTF8.GetBytes($"{id}.{hora}."), .. corpo];
    var certa = HMACSHA256.HashData(segredo, assinado);
    var veio = new byte[32];
    if (!Convert.TryFromBase64String(assinatura, veio, out var n) || n != 32 || !CryptographicOperations.FixedTimeEquals(certa, veio))
        return Results.Text("lacre errado", statusCode: 401);

    if (!long.TryParse(hora, out var s) || Math.Abs(DateTimeOffset.UtcNow.ToUnixTimeSeconds() - s) > 300)
        return Results.Text("carta velha", statusCode: 401);

    lock (recebidos) if (!recebidos.Add(id)) return Results.Text("já tinha recebido");   // 200: ele para de insistir

    var pedido = JsonDocument.Parse(corpo).RootElement.GetProperty("pedido").GetInt32();
    // aqui: gravar e sair. O trabalho de verdade fica para depois
    return Results.Text($"pedido {pedido} anotado");
});
app.Run();
```

```bash
manda() {  # id, hora, corpo assinado, corpo enviado
  s=$(printf '%s.%s.%s' "$1" "$2" "$3" | openssl dgst -sha256 -hmac combinado-so-entre-nos -binary | base64)
  curl -s -w " (%{http_code})\n" localhost:5000/webhooks/pagamentos -H "webhook-id: $1" -H "webhook-timestamp: $2" -H "webhook-signature: $s" -d "$4"
}
agora=$(date +%s)
manda m1 $agora '{"pedido":7}' '{"pedido":7}'
manda m1 $agora '{"pedido":7}' '{"pedido":7}'                 # ele mandou de novo
manda m2 $agora '{"pedido":7}' '{"pedido":8}'                 # alguém mexeu no caminho
manda m3 $((agora - 3600)) '{"pedido":7}' '{"pedido":7}'      # guardada há uma hora
```

```text saída
pedido 7 anotado (200)
já tinha recebido (200)
lacre errado (401)
carta velha (401)
```

## Os bytes exatos

Se você ler como objeto e transformar em JSON de novo para conferir, um espaço a mais já muda tudo, e a assinatura **nunca** bate. Leia o corpo cru, confira, e só então converta.

E use `FixedTimeEquals`. Uma comparação comum para na primeira letra diferente, e o tempo de resposta acaba dando pistas.

## Responda em poucos segundos

Quem envia espera pouco: cinco, dez segundos. Demorou, ele conta como falha e **manda outra vez**. Grave a mensagem em uma tabela, responda 200, e deixe um [serviço de fundo](/conceitos/backgroundservice-e-tarefas-hospedadas-no-dotnet) processar.

| Resposta | Quem envia entende |
| --- | --- |
| 2xx | Entregue |
| 4xx, 5xx, ou demora | Tento mais tarde, por horas ou dias |

Chegam fora de ordem, também. "Estornado" pode vir antes de "pago". Para o que envolve dinheiro, trate o aviso como um **toque**: pergunte à API deles a situação atual.

## Enviar

Se é você quem avisa os outros:

1. Grave na [outbox](/conceitos/outbox-em-csharp), e nunca no meio do pedido da pessoa.
2. Assine do mesmo jeito. Há um padrão aberto, o **Standard Webhooks**, com estes três cabeçalhos.
3. Tente de novo com espera crescente, por um ou dois dias, e depois avise o dono do endereço.
4. O endereço é **cadastrado pelo cliente**. Recuse os que apontam para a sua rede interna, ou ele usará a sua API para olhar lá dentro.
5. Mostre uma tela com as entregas e um botão "enviar de novo". Economiza muito suporte.

## Testar na sua máquina

O serviço de fora não alcança o seu `localhost`. Um **túnel** cria um endereço público temporário: Dev Tunnels, da Microsoft, ou Cloudflare Tunnel. E quase todo serviço de pagamento tem um botão de "enviar evento de teste".

> [!nao] Trocar o segredo
>
> Aceite **dois** por alguns dias, o antigo e o novo. Por isso o padrão permite várias assinaturas no mesmo cabeçalho, separadas por espaço.

> [!atencao] O formato de cada um
>
> Cada provedor tem o seu cabeçalho e a sua receita de assinatura. Siga a página dele, e use a biblioteca oficial quando houver.
