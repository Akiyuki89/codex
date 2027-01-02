> [!definicao]
>
> São os dois lados da mesma preguiça. **Mass assignment**: usar a entidade como entrada deixa o cliente gravar campos que não devia, como `admin: true`. **Excesso de dados**: devolver a entidade inteira entrega campos que a tela nem mostra, como o resumo da senha.

> [!analogia] A ficha de matrícula
>
> A secretária entrega à mãe a ficha **interna** da escola para preencher. Lá embaixo há um quadro: "desconto concedido", "nota final". A mãe, sem maldade ou com, preenche. Na volta, a ficha vai **inteira** ao mural. O certo são dois papéis: um **formulário** com os campos da mãe, e um **aviso** com o que o público pode ver.

```animacao
ficha-de-matricula-cs
```

## A falha e o conserto

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

// 1. a própria entidade entra e sai
app.MapPost("/v1/clientes", (Cliente c) => c);

// 2. um tipo para entrar, outro para sair
app.MapPost("/v2/clientes", (NovoCliente n) =>
{
    var c = new Cliente { Nome = n.Nome, Email = n.Email, SenhaResumo = "$argon2id$…" };
    return new ClienteResposta(c.Nome, c.Desconto);
});

app.Run();

class Cliente
{
    public string Nome { get; set; } = "";
    public string Email { get; set; } = "";
    public string SenhaResumo { get; set; } = "$argon2id$…";
    public decimal Desconto { get; set; }
    public bool Gerente { get; set; }
}

record NovoCliente(string Nome, string Email);
record ClienteResposta(string Nome, decimal Desconto);
```

```bash
corpo='{"nome":"Davi","email":"davi@exemplo.com","desconto":90,"gerente":true}'
for v in v1 v2; do echo "$v: $(curl -s localhost:5000/$v/clientes -H 'Content-Type: application/json' -d "$corpo")"; done
```

```text saída
v1: {"nome":"Davi","email":"davi@exemplo.com","senhaResumo":"$argon2id$…","desconto":90,"gerente":true}
v2: {"nome":"Davi","desconto":0}
```

Na primeira, o Davi virou gerente com 90% de desconto, e ainda recebeu de volta o resumo da senha. Na segunda, os campos a mais **não tinham onde cair**.

O nome do campo nem precisa ser adivinhado: a resposta da primeira versão **mostra todos**.

## Recusar o desconhecido

Ignorar em silêncio é seguro, e esconde erros de digitação de quem usa a API. Dá para recusar:

```csharp trecho
builder.Services.ConfigureHttpJsonOptions(o =>
    o.SerializerOptions.UnmappedMemberHandling = JsonUnmappedMemberHandling.Disallow);
```

Com isso, um campo a mais responde 400. O preço: uma versão nova do aplicativo, que mande um campo ainda não conhecido pelo servidor, passa a falhar.

## Na atualização

O mesmo vale ao mudar. Estes três são perigosos com a entidade como entrada:

```csharp trecho
banco.Update(clienteVindoDoCorpo);                       // grava todas as colunas
banco.Entry(existente).CurrentValues.SetValues(corpo);   // copia tudo que tiver nome igual
mapeador.Map(corpo, existente);                          // idem, se o corpo for a entidade
```

Com um DTO que só tem os campos permitidos, os dois últimos ficam seguros.

## Na resposta

- Projete no banco com `Select`. O campo que não sai do banco **não vaza**.
- `[JsonIgnore]` na entidade ajuda, e é uma lista do que **não** pode. A próxima coluna nasce visível. DTO é a lista do que **pode**.
- Cuidado com *logs*: `log.LogInformation("{@Cliente}", cliente)` escreve a entidade inteira.
- Papéis diferentes pedem respostas diferentes. O atendente não vê o que o gerente vê.

> [!nao] "A tela não mostra"
>
> A tela não mostra, e a aba Rede do navegador mostra. Tudo o que a API devolve é público para quem recebeu.

> [!atencao] Um teste de fotografia
>
> Guarde a resposta de cada endereço em um arquivo, com [testes de aprovação](/conceitos/testes-de-aprovacao-com-verify-no-dotnet). Quando alguém acrescentar uma coluna sensível, o teste mostra o campo novo antes do cliente.
