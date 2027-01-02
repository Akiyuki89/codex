> [!definicao]
>
> Um **checklist** é uma lista curta de coisas que, esquecidas, já derrubaram alguém. Pilotos usam, mesmo com vinte anos de voo. Aqui está a da sua API: o que conferir **antes** de as pessoas chegarem.

> [!analogia] Abrir o restaurante
>
> Cinco minutos antes, o gerente anda com a prancheta: gás, extintor, troco, banheiro, porta de emergência **destrancada**. Ele sabe tudo de cor. Anda com a prancheta porque, no dia corrido, é **justamente** o óbvio que se esquece.

```animacao
prancheta-do-gerente-cs
```

## Um roteiro que confere

Vamos montar uma API com descuidos comuns, e a mesma, arrumada:

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
var arrumada = builder.Configuration.GetValue<bool>("Arrumada");
builder.Services.AddOpenApi();
builder.Services.AddProblemDetails();
builder.Services.AddHealthChecks();
if (arrumada) builder.WebHost.ConfigureKestrel(k => { k.AddServerHeader = false; k.Limits.MaxRequestBodySize = 1_000_000; });
var app = builder.Build();

if (arrumada)
{
    app.UseExceptionHandler();
    app.Use((c, proximo) =>
    {
        c.Response.Headers.XContentTypeOptions = "nosniff";
        c.Response.Headers.ContentSecurityPolicy = "default-src 'none'; frame-ancestors 'none'";
        return proximo();
    });
    app.MapHealthChecks("/vivo");
}
else
{
    app.UseDeveloperExceptionPage();
    app.MapOpenApi();
}
app.MapGet("/erro", string () => throw new InvalidOperationException("senha do banco errada em db-interno-3"));
app.Run();
```

```bash conferir.sh
A=localhost:5000
diz() { [ "$2" = sim ] && echo "✔ $1" || echo "✘ $1"; }
cab() { curl -s -D - -o /dev/null $A/$1 | tr -d '\r'; }
cod() { curl -s -o /dev/null -w '%{http_code}' $A/$1; }

diz "o erro não conta segredos"        $(curl -s $A/erro | grep -q "db-interno" || echo sim)
diz "a documentação está fechada"      $([ $(cod openapi/v1.json) = 404 ] && echo sim)
diz "não diz qual é o servidor"        $(cab erro | grep -qi '^server:' || echo sim)
diz "tem nosniff"                      $(cab nada | grep -qi 'nosniff' && echo sim)
diz "responde se está viva"            $([ $(cod vivo) = 200 ] && echo sim)
```

```text com os descuidos
✘ o erro não conta segredos
✘ a documentação está fechada
✘ não diz qual é o servidor
✘ tem nosniff
✘ responde se está viva
```

```text arrumada
✔ o erro não conta segredos
✔ a documentação está fechada
✔ não diz qual é o servidor
✔ tem nosniff
✔ responde se está viva
```

Ponha um roteiro assim no fim da publicação. Ele leva um segundo, e não se cansa.

## A lista

**Segurança**

- HTTPS em tudo, com HSTS. Certificado que se renova **sozinho**.
- Segredos fora do código, e trocados desde a fase de testes.
- Autorização ligada por **padrão**, com exceção marcada rota a rota.
- CORS com endereços certos, e não `AllowAnyOrigin`.
- Limite de pedidos no login e nas rotas caras.
- `dotnet list package --vulnerable` no CI.

**Dados**

- Backup automático, e **uma restauração feita** de verdade.
- Migração rodada uma vez, antes de trocar a versão.
- O usuário do banco só pode o que a API precisa.

**Aguentar o tranco**

- Prazo em toda chamada para fora.
- `/vivo` sem banco, `/pronto` com banco.
- Desligamento que termina o que começou.
- Mais de uma cópia, e chaves de cookie divididas entre elas.

**Enxergar**

- Registros em JSON, sem dados pessoais.
- Alerta de **erros** e de **lentidão**, que chega a uma pessoa.
- Um aviso se ninguém comprar nada por quinze minutos, em horário de movimento.

**Gente**

- Como voltar à versão anterior, **escrito** e ensaiado.
- Quem é chamado, e quem é chamado se a primeira pessoa não atender.

## O teste do susto

Antes de abrir, em um ambiente de ensaio, **quebre** de propósito: desligue o banco por um minuto. Mate uma cópia. Encha o disco. O que você descobre em dez minutos, de tarde e com café, vale mais que qualquer lista.

> [!nao] Nem tudo no primeiro dia
>
> Uma loja pequena não precisa de dez cópias. Precisa de **backup, HTTPS, segredos no lugar e um alerta**. Comece por esses quatro.

> [!atencao] Depois de cada queda
>
> Acrescente à lista **uma linha**: a que teria evitado aquilo. Em dois anos, a sua lista será melhor que esta.
