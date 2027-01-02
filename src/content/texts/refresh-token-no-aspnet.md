> [!definicao]
>
> Um JWT bom **dura pouco**. Para a pessoa não digitar a senha a cada dez minutos, ela recebe junto um **refresh token** (token de renovação), que serve para uma coisa só: pedir outro token de acesso.

> [!analogia] O passe do dia e a carteirinha
>
> No clube, o **passe** de entrada vale por um dia, e a catraca nem consulta o sistema. Para pegar o passe de amanhã, você mostra a **carteirinha** na secretaria, que tem computador e confere se está em dia. Cancelou o título? A secretaria não dá mais passe. E, a cada retirada, a carteirinha é **trocada por outra**, com número novo.

```animacao
passe-e-carteirinha-cs
```

## Trocar, e perceber o reuso

```csharp Program.cs
using System.Collections.Concurrent;
using System.Security.Cryptography;
using System.Text;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<Renovacoes>();
var app = builder.Build();

app.MapPost("/entrar", (Renovacoes r) => new { acesso = "jwt-novo", renovacao = r.Criar(usuario: 7, familia: Guid.NewGuid()) });

app.MapPost("/renovar", (Pedido p, Renovacoes r) => r.Trocar(p.Renovacao) is { } nova
    ? Results.Ok(new { acesso = "jwt-novo", renovacao = nova })
    : Results.Unauthorized());

app.Run();

record Pedido(string Renovacao);

class Linha(int usuario, Guid familia, DateTimeOffset vence)
{
    public int Usuario => usuario;
    public Guid Familia => familia;
    public DateTimeOffset Vence => vence;
    public bool Usada;
    public bool Cancelada;
}

class Renovacoes   // em produção, uma tabela no banco
{
    readonly ConcurrentDictionary<string, Linha> linhas = new();
    readonly Lock trava = new();

    public string Criar(int usuario, Guid familia)
    {
        var codigo = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32));
        linhas[Resumo(codigo)] = new(usuario, familia, DateTimeOffset.UtcNow.AddDays(14));
        return codigo;
    }

    public string? Trocar(string codigo)
    {
        lock (trava)
        {
            if (!linhas.TryGetValue(Resumo(codigo), out var linha)) return null;

            if (linha.Usada)   // já foi trocado: alguém tem uma cópia
            {
                foreach (var l in linhas.Values.Where(l => l.Familia == linha.Familia)) l.Cancelada = true;
                return null;
            }

            if (linha.Cancelada || linha.Vence < DateTimeOffset.UtcNow) return null;
            linha.Usada = true;
            return Criar(linha.Usuario, linha.Familia);
        }
    }

    // no banco fica o resumo, e não o código
    static string Resumo(string codigo) => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(codigo)));
}
```

```bash
pegar() { python3 -c 'import sys,json; print(json.load(sys.stdin)["renovacao"])'; }
renovar() { curl -s -o resposta.json -w "%{http_code}\n" localhost:5000/renovar -H "Content-Type: application/json" -d "{\"renovacao\":\"$1\"}"; }

primeira=$(curl -s -X POST localhost:5000/entrar | pegar)
echo "troca a primeira:       $(renovar "$primeira")"
segunda=$(pegar < resposta.json)
echo "troca a segunda:        $(renovar "$segunda")"
terceira=$(pegar < resposta.json)
echo "a primeira reaparece:   $(renovar "$primeira")"
echo "e a terceira, legítima: $(renovar "$terceira")"
```

```text saída
troca a primeira:       200
troca a segunda:        200
a primeira reaparece:   401
e a terceira, legítima: 401
```

Olhe a última linha. A terceira era legítima e foi recusada **de propósito**. Se a primeira reapareceu, há **duas pessoas** com códigos da mesma família, e não dá para saber qual é a verdadeira. Cancelam-se todas, e a dona entra de novo com a senha. O intruso fica de fora.

## Por que guardar só o resumo

O código vale como senha por duas semanas. Se alguém copiar a tabela, com o resumo (*hash*) não consegue usar nada. Aqui `SHA256` é suficiente, porque o código é sorteado e longo. Para senhas de gente, [não é](/conceitos/guardar-senhas-em-csharp).

## Onde o cliente guarda

| Cliente | Lugar |
| --- | --- |
| Site no navegador | Cookie `HttpOnly`, com caminho restrito a `/renovar` |
| Android | Keystore |
| iPhone | Keychain |
| Programa de servidor | Nem precisa: use credenciais de serviço |

`localStorage` não é um bom lugar: qualquer script da página lê.

## A tela com dois pedidos ao mesmo tempo

O token vence, e a tela faz três chamadas. As três levam 401, e as três tentam renovar **com o mesmo código**. A segunda vai parecer roubo. Duas saídas, que se somam: no cliente, **uma** renovação por vez, com as outras esperando; no servidor, aceitar o código anterior por alguns segundos.

## Preciso fazer isso à mão?

Muitas vezes, não. O [ASP.NET Core Identity](/conceitos/aspnet-identity) traz endereços prontos de entrar e renovar, e provedores como [Keycloak e Entra](/conceitos/keycloak-e-microsoft-entra-com-aspnet) cuidam de tudo. O exemplo acima serve para entender o que eles fazem por você.

> [!nao] Refresh token como JWT
>
> Há quem faça o de renovação também como JWT, sem guardar nada. Aí não há como cancelar nem perceber o reuso, e perde-se todo o motivo de ele existir.

> [!atencao] "Sair de todos os aparelhos"
>
> Com a tabela, esse botão é um `UPDATE`: cancele todas as linhas do usuário. Em até dez minutos, quando os tokens de acesso vencerem, todos estão fora.
