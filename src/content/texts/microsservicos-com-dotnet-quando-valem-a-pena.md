> [!definicao]
>
> **Microsserviços** são vários programas pequenos no lugar de um grande, cada um com o seu banco e a sua publicação. Resolvem sobretudo um problema de **organização**: muitos times mexendo na mesma coisa. Em troca, trazem rede, filas, mensagens repetidas e muito mais para operar.

> [!analogia] Uma cozinha ou um shopping
>
> Um restaurante tem **uma** cozinha: tudo à mão, um grito resolve. Um shopping tem vinte restaurantes, cada um com fogão, gerente e horário. Um pega fogo, e os outros seguem. Ótimo, **se você tem gente para vinte cozinhas**. Com três cozinheiros, são vinte fogões para limpar e ninguém cozinhando.

```animacao
cozinha-ou-shopping-cs
```

## A conta de uma chamada

```csharp custo.cs
using System.Diagnostics;
using System.Net.Http.Json;

var builder = WebApplication.CreateSlimBuilder();
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
await using var servico = builder.Build();
servico.MapGet("/preco/{quilos}", (int quilos) => (quilos * 7).ToString());
await servico.StartAsync();

using var http = new HttpClient { BaseAddress = new Uri(servico.Urls.First()) };
await http.GetStringAsync("/preco/1");   // aquecer

var t = Stopwatch.GetTimestamp();
long soma = 0;
for (var i = 0; i < 1_000_000; i++) soma += Preco(i % 9);
var metodo = Stopwatch.GetElapsedTime(t).TotalNanoseconds / 1_000_000;

t = Stopwatch.GetTimestamp();
for (var i = 0; i < 1_000; i++) soma += int.Parse(await http.GetStringAsync($"/preco/{i % 9}"));
var rede = Stopwatch.GetElapsedTime(t).TotalNanoseconds / 1_000;

Console.WriteLine(rede / metodo > 1000 ? "pela rede: mais de mil vezes mais lento" : "pela rede: parecido");
Console.WriteLine($"(contas feitas: {(soma > 0 ? "sim" : "não")})");

[System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.NoInlining)]
static int Preco(int quilos) => quilos * 7;
```

```bash
dotnet run -c Release custo.cs
```

```text saída
pela rede: mais de mil vezes mais lento
(contas feitas: sim)
```

E isso foi dentro da **mesma máquina**, sem rede de verdade, sem TLS e sem falhar. O tempo ainda é pequeno para uma tela. O problema é fazer quarenta dessas por clique.

## O que você ganha e o que paga

| Ganha | Paga |
| --- | --- |
| Cada time publica quando quer | Contratos entre times, com versões |
| Escalar só a parte pesada | Banco, fila e painel para cada um |
| Uma parte cai, outras seguem | Falhas **parciais**, mais difíceis de entender |
| Tecnologias diferentes | Ninguém conhece todas |
| | [Sagas](/conceitos/sagas-em-dotnet) no lugar de transações |
| | Um `JOIN` vira duas chamadas ou uma cópia dos dados |

## O pior dos dois

Chama-se **monólito distribuído**: dez serviços que precisam ser publicados juntos, na ordem certa, e todos lendo o mesmo banco. Os sinais:

- uma mudança pequena mexe em quatro repositórios;
- se um cai, todos caem;
- dois serviços gravam na mesma tabela.

Esse desenho tem todos os custos da lista e nenhum ganho.

## Está na hora?

```ramos
O que dói hoje?
Publicar demora porque três times esperam uns pelos outros -> Tire um serviço, na fronteira que mais dói
Uma parte precisa de dez vezes mais máquina -> Tire essa parte
O código está confuso -> Arrume os módulos. Serviços só espalham a confusão
O sistema está lento -> Meça. Quase sempre é uma consulta
"É mais moderno" -> Ainda não
```

Uma boa fronteira já se mostrou no [monólito modular](/conceitos/monolito-modular-em-dotnet): o módulo que tem contrato pequeno, tabelas próprias e quase não conversa.

## Quantos?

Não há número. Uma referência: **menos** serviços que times, ou no máximo um ou dois por time. Cinco pessoas com trinta serviços passam o dia cuidando de encanamento.

## Se for o caso, o .NET ajuda

| Precisa de | Há |
| --- | --- |
| Rodar tudo na sua máquina com um comando | **Aspire** |
| Chamar o outro com prazo e nova tentativa | [Resiliência](/conceitos/resiliencia-timeout-retry-e-circuit-breaker-no-dotnet) |
| Avisar sem esperar | [RabbitMQ](/conceitos/rabbitmq-com-dotnet) e [outbox](/conceitos/outbox-em-csharp) |
| Uma porta só | [YARP](/conceitos/yarp-um-gateway-em-dotnet) |
| Seguir um pedido pelos serviços | OpenTelemetry |

O **Aspire** merece um olhar mesmo com um serviço só: descreve em C# a API, o banco e a fila, sobe tudo junto e traz um painel de logs e rastros.

> [!nao] Comece pela observação
>
> Antes de tirar o segundo serviço, tenha rastreamento, logs centrais e publicação automática. Sem isso, a pergunta "por que falhou?" leva um dia.

> [!atencao] Dá para voltar
>
> Juntar dois serviços que só conversam entre si é uma melhoria, e não uma derrota. Várias empresas conhecidas fizeram isso em público.
