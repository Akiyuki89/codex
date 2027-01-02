> [!definicao]
>
> O compilador avisa em inglês, com um código, como `CS0103`. Aqui estão as mensagens **que mais aparecem**, geradas de verdade (a da linha 3 foi encurtada), e o que cada uma pede.

> [!analogia] A luz do painel
>
> Acende uma luz amarela com um desenho estranho. O manual traduz: "**pneu baixo**, calibre". Sem ele, você troca a bateria.

## Os do compilador

Este arquivo tem um erro por linha, de propósito:

```csharp erros.cs
string nome = 5;
Console.WriteLine(nomee);
"Ana".Gritar();
Pecca p = new();
int total = 9.90m;
Somar(1);
var x;
const int N = 3; N = 4;
if (nome = "Ana") { }
int Dez() { }
static int Somar(int a, int b) => a + b;
class Peca { private int id; } class Uso { int V(Peca p) => p.id; }
```

```text o que o compilador diz
linha 1  CS0029: Cannot implicitly convert type 'int' to 'string'
linha 2  CS0103: The name 'nomee' does not exist in the current context
linha 3  CS1061: 'string' does not contain a definition for 'Gritar'
linha 4  CS0246: The type or namespace name 'Pecca' could not be found (are you missing a using directive or an assembly reference?)
linha 5  CS0266: Cannot implicitly convert type 'decimal' to 'int'. An explicit conversion exists (are you missing a cast?)
linha 6  CS7036: There is no argument given that corresponds to the required parameter 'b' of 'Somar(int, int)'
linha 7  CS0818: Implicitly-typed variables must be initialized
linha 8  CS0131: The left-hand side of an assignment must be a variable, property or indexer
linha 9  CS0029: Cannot implicitly convert type 'string' to 'bool'
linha 10  CS0161: 'Dez()': not all code paths return a value
linha 12  CS0122: 'Peca.id' is inaccessible due to its protection level
```

| Código | Em português | Faça |
| --- | --- | --- |
| CS0029, CS0266 | Não cabe neste tipo | Converta, ou mude o tipo |
| CS0103 | Não conheço esse nome | Erro de digitação, ou nasceu em outro bloco |
| CS0246 | Não conheço esse tipo | Falta `using`, pacote ou referência |
| CS1061 | Isso não tem esse método | Digitação, ou falta o `using` da extensão |
| CS7036 | Faltou um argumento | Veja o que o método pede |
| CS0818 | `var` precisa de um valor | Dê o valor, ou escreva o tipo |
| CS0131 | O lado esquerdo não muda | É constante, ou você quis `==` |
| CS0161 | Falta devolver em algum caminho | Um `return` no fim |
| CS0122 | É privado | Use algo público |
| CS1002 | Falta `;` | Olhe também a linha **de cima** |

## Os avisos sobre nulo

| Aviso | Quer dizer | Faça |
| --- | --- | --- |
| CS8602 | Pode estar nulo aqui | `?.`, ou confira antes |
| CS8618 | A propriedade nasce nula | `required`, ou um valor inicial |
| CS8600, CS8603 | Nulo onde não devia | Ponha `?` no tipo, ou trate |

O `!` cala o aviso sem resolver. Cada `!` é uma aposta.

## Ao rodar

| Exceção | Quase sempre é |
| --- | --- |
| `NullReferenceException` | Uma busca que não achou, e ninguém conferiu |
| `InvalidOperationException: Sequence contains no elements` | `First()` em lista vazia |
| `KeyNotFoundException` | `dic[chave]`. Use `TryGetValue` |
| `FormatException` | `Parse` de algo que não é número. Use `TryParse` |
| `Collection was modified` | Mexeu na lista dentro do `foreach` dela |
| `TaskCanceledException` em `HttpClient` | Passou do tempo |
| `ObjectDisposedException` | Usou o `DbContext` depois do fim do pedido |

## Os do ASP.NET

```csharp quebrada.cs
#:sdk Microsoft.NET.Sdk.Web
#:property PublishAot=false
var app = WebApplication.CreateBuilder(args).Build();
app.MapPost("/pecas", (Peca p) => p);
app.MapGet("/preco", ([Microsoft.AspNetCore.Mvc.FromServices] Tabela t) => t.Nome);
app.Run();
record Peca(string Nome, int Quantas);
class Tabela { public string Nome => "tabela"; }
```

```text cinco pedidos, cinco respostas
GET /pecas                 405
GET /peca                  404
POST sem Content-Type      415
POST com texto no número   400
serviço não registrado     500
```

| Veio | Procure |
| --- | --- |
| 404 | Digitação, rota com prefixo, `MapControllers()` esquecido |
| 405 | O endereço existe, e o **verbo** está errado |
| 415 | Falta `Content-Type: application/json` |
| 400 sem explicação | O JSON não cabe no tipo. Veja o terminal |
| 401 com token certo | `UseAuthentication` faltando ou fora de ordem, relógio, `aud` diferente |
| `No service for type` | Você pediu no construtor e não registrou |
| `Cannot consume scoped service … from singleton` | Crie um escopo |
| `A second operation was started on this context` | Faltou um `await`, ou `WhenAll` com o mesmo contexto |
| "CORS" no navegador | `UseCors` antes de `UseAuthorization`. Às vezes, é um 500 disfarçado |
| `Address already in use` | Outra cópia ainda está rodando |

## Método para qualquer erro

**Sem desespero**

```fluxo
Leia a mensagem inteira -> Ache a primeira linha do SEU código -> O que mudou? -> Reduza até dez linhas -> Procure pelo código do erro
```

> [!nao] O erro estranho depois de trocar de galho
>
> `dotnet build` diz coisas sem sentido? Apague as pastas `bin` e `obj`, e compile de novo. Resolve mais vezes do que deveria.

> [!atencao] Copiar a correção da internet
>
> Veja a data. Uma resposta de 2014 é do .NET Framework, e manda editar um `web.config` que você não tem.
