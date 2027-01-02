> [!definicao]
>
> **ASP.NET Core** é um conjunto de peças do .NET para construir programas que **atendem pela internet**: sites, APIs e serviços. Ele cuida do que todo servidor precisa (receber o pedido, achar quem responde, devolver) e deixa para você a parte que é só sua.

> [!analogia] Abrir a porta da lavanderia
>
> Até aqui, a Rute lavava a roupa da família: terminou, desligou a máquina e foi dormir. Agora ela vai **abrir a porta para a rua**. Precisa de balcão, campainha, fila, placa de preços e horário. O ASP.NET Core é o kit de loja pronta: a Rute só decide **o que fazer com a roupa**.

```animacao
abrir-a-porta-da-lavanderia-cs
```

## Programa que termina, programa que espera

Os programas dos módulos anteriores faziam o serviço e acabavam. Um servidor faz diferente:

**A vida de um servidor**

```fluxo
Liga | Prepara as peças e abre a porta
Espera | Fica parado até alguém chamar
Atende | Lê o pedido, trabalha, responde
Volta a esperar | E repete isso milhares de vezes
Desliga | Só quando alguém manda
```

E atende **vários ao mesmo tempo**. Enquanto um pedido espera o banco de dados, outro já está sendo lido.

## O que vem na caixa

| Peça | O que faz | Artigo |
| --- | --- | --- |
| Kestrel | Abre a porta e conversa com a internet | [Kestrel](/conceitos/kestrel-o-servidor-por-dentro-no-aspnet) |
| Roteamento | Decide quem atende cada endereço | [Roteamento](/conceitos/roteamento-no-aspnet) |
| Middlewares | Etapas por onde todo pedido passa | [Middlewares](/conceitos/o-caminho-de-uma-requisicao-middlewares-no-aspnet) |
| Injeção de dependência | Entrega a cada parte o que ela precisa | [Injeção](/conceitos/injecao-de-dependencia-no-aspnet) |
| Configuração | Lê ajustes de arquivos e do ambiente | [Configuração](/conceitos/configuracao-appsettings-ambiente-e-segredos-no-aspnet) |
| Logs | O diário do que aconteceu | [Logs](/conceitos/logs-com-ilogger-no-aspnet) |

## O que dá para construir

- **API**: responde dados, geralmente em JSON, para um site ou aplicativo usar. É o foco desta trilha.
- **Páginas**: o servidor monta o HTML. Aqui moram Razor Pages, MVC e Blazor.
- **Tempo real**: avisos que chegam sem a pessoa recarregar, com SignalR.
- **Serviço a serviço**: programas conversando entre si, com gRPC ou filas.

## Os três modelos de projeto

O comando `dotnet new` cria um projeto a partir de um modelo:

| Comando | Cria |
| --- | --- |
| `dotnet new web` | Um servidor vazio, com uma linha de resposta |
| `dotnet new webapi` | Uma API de exemplo, com documentação |
| `dotnet new webapp` | Um site com páginas |

Veja o que o menor deles escreve para você:

```bash
dotnet new web -n Lavanderia
```

```text Lavanderia/Program.cs
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.MapGet("/", () => "Hello World!");

app.Run();
```

São quatro linhas de trabalho: preparar, construir, ligar um endereço a uma resposta e abrir a porta. O próximo passo é entender o que é um pedido, em [HTTP para quem nunca viu](/conceitos/http-para-quem-nunca-viu-com-o-aspnet).

> [!nao] ASP.NET antigo
>
> Se o tutorial fala em `Global.asax`, `Web.config` cheio de regras ou "Web Forms", ele é da geração anterior, só para Windows. A de hoje se chama ASP.NET **Core**, mesmo que muita gente diga só "ASP.NET".

> [!atencao] Precisa decorar tudo isso?
>
> Não. Um servidor útil usa três ou quatro dessas peças. As outras entram quando o problema delas aparecer.
