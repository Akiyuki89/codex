> [!definicao]
>
> **Kestrel** é o programa que abre a porta da rede, ouve os pedidos e entrega cada um ao seu código. Ele vem **dentro** da sua aplicação: não é preciso instalar um servidor web à parte para começar.

> [!analogia] O porteiro
>
> O seu código é a lavanderia. O Kestrel é o **porteiro**: fica em uma porta com número na parede, deixa entrar, confere se o pacote não é grande demais, dispensa quem entra e fica calado ocupando a fila. Ele não sabe lavar roupa. Só sabe **receber e conduzir**, e faz isso muito depressa.

```animacao
porteiro-kestrel-cs
```

## O endereço: máquina e porta

Um computador tem uma entrada de rede e milhares de **portas** numeradas. O endereço `http://localhost:5000` diz:

- `http`: o jeito de conversar.
- `localhost`: este mesmo computador.
- `5000`: o número da porta.

| Endereço de escuta | Quem consegue chegar |
| --- | --- |
| `http://localhost:5000` | Só programas desta máquina |
| `http://0.0.0.0:5000` ou `http://*:5000` | Qualquer máquina que alcance esta |

Em contêiner e servidor costuma-se usar o segundo. No seu computador, prefira o primeiro: nada de abrir a porta para a rede do café.

## Quatro jeitos de escolher a porta

```csharp Program.cs
var app = WebApplication.Create(args);

app.MapGet("/", () => "de pé");
app.Lifetime.ApplicationStarted.Register(() =>
    Console.WriteLine("Atendendo em: " + string.Join(", ", app.Urls)));

app.Run();
```

Sem dizer nada, com a linha de comando, com a variável de ambiente e com as duas juntas:

```bash
dotnet run --no-launch-profile
dotnet run --no-launch-profile --urls http://localhost:5207
ASPNETCORE_URLS=http://localhost:5208 dotnet run --no-launch-profile
ASPNETCORE_URLS=http://localhost:5208 dotnet run --no-launch-profile --urls http://localhost:5209
```

```text saída
Atendendo em: http://localhost:5300
Atendendo em: http://localhost:5300
Atendendo em: http://localhost:5300
Atendendo em: http://localhost:5300
```

Na última, a linha de comando venceu a variável. É a regra geral da [configuração](/conceitos/configuracao-appsettings-ambiente-e-segredos-no-aspnet): o que é dito mais perto da hora de ligar ganha.

Também dá para fixar no `appsettings.json`, com mais detalhes:

```json appsettings.json
{
  "Kestrel": {
    "Endpoints": {
      "Http": { "Url": "http://localhost:5300" }
    }
  }
}
```

## launchSettings.json: só no seu computador

O `dotnet run` sem `--no-launch-profile` lê `Properties/launchSettings.json`, que guarda a porta e o ambiente de desenvolvimento. Esse arquivo **não vai** para o servidor. Se algo funciona aí e falha na produção, olhe primeiro para ele.

## Limites que protegem

O porteiro já vem com regras:

| Limite | Padrão | Para quê |
| --- | --- | --- |
| `MaxRequestBodySize` | Perto de 28,6 MB | Ninguém manda um pacote que não cabe |
| `RequestHeadersTimeout` | 30 segundos | Quem começa a falar e para é dispensado |
| `KeepAliveTimeout` | 130 segundos | Conexão parada é fechada |
| `MaxConcurrentConnections` | Sem limite | Você define, se quiser |

Mudar é uma linha:

```csharp trecho
builder.WebHost.ConfigureKestrel(k =>
    k.Limits.MaxRequestBodySize = 5 * 1024 * 1024); // 5 MB
```

Para aceitar arquivos maiores só em **um** endereço, mude só nele. Está em [Enviar e receber arquivos](/conceitos/enviar-e-receber-arquivos-no-aspnet).

## Precisa de outro servidor na frente?

O Kestrel aguenta a internet sozinho. Mesmo assim é comum haver um **proxy** na frente, como o Nginx ou o balanceador da nuvem. Ele cuida do certificado, divide o movimento entre várias cópias e segura abusos. O passo a passo está em [ASP.NET Core com Nginx](/conceitos/aspnet-em-um-servidor-linux-com-nginx).

> [!nao] "Address already in use"
>
> A porta já tem dono: quase sempre uma cópia da sua API esquecida em outro terminal. Feche a antiga ou escolha outro número.

> [!atencao] Porta diferente no contêiner
>
> As imagens oficiais do ASP.NET ouvem na porta **8080**, e não na 80 nem na 5000. Quem esquece disso passa a tarde olhando para uma porta vazia.
