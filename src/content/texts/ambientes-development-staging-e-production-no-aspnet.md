> [!definicao]
>
> O **ambiente** é um nome que diz ao programa **onde ele está**: na mesa de quem programa (*Development*), no ensaio (*Staging*) ou valendo (*Production*). O código é o mesmo. O que muda é a configuração e o quanto ele conta sobre si.

> [!analogia] Ensaio e estreia
>
> No ensaio de teatro, o ator para, xinga e pergunta a fala. O diretor quer **ver o erro inteiro**. Na estreia, se algo dá errado, a cortina fecha com um educado "voltamos já", e o que aconteceu vai para o caderno do diretor. Mostrar os bastidores para a plateia seria constrangedor, e, em um sistema, **perigoso**.

```animacao
ensaio-e-estreia-cs
```

## O mesmo erro, dois comportamentos

```csharp Program.cs
var app = WebApplication.Create(args);

if (app.Environment.IsDevelopment())
    app.MapGet("/dev/ajuda", () => "só para quem programa");

app.MapGet("/onde", () => app.Environment.EnvironmentName);
app.MapGet("/quebra", string () => throw new InvalidOperationException("a correia da máquina 3 arrebentou"));

app.Run();
```

```bash
curl -s localhost:5000/onde; echo
curl -s -w "[%{http_code}]\n" localhost:5000/quebra | head -1
curl -s -o /dev/null -w "ajuda: %{http_code}\n" localhost:5000/dev/ajuda
```

```text ASPNETCORE_ENVIRONMENT=Development
Development
System.InvalidOperationException: a correia da máquina 3 arrebentou
ajuda: 200
```

```text sem a variável
Production
[500]
ajuda: 404
```

Em desenvolvimento, a resposta traz o erro completo, com arquivo e linha. Em produção, só o 500. O detalhe foi para o log, onde só você lê.

## O que muda com o ambiente

| | Development | Production |
| --- | --- | --- |
| Página com o erro completo | Sim | Não |
| User secrets | Lidos | Ignorados |
| `appsettings.{Ambiente}.json` | `.Development.json` | `.Production.json` |
| Conferência dos tempos de vida | Ao ligar | Desligada |
| Documentação da API | Costuma ficar aberta | Costuma ficar fechada |

*Staging* é o ensaio geral: configuração de produção, dados de mentira. Você pode inventar outros nomes, como `Testes`, e perguntar com `app.Environment.IsEnvironment("Testes")`.

## Quem define

No seu computador, o `launchSettings.json` já põe `Development`. No servidor, ninguém põe nada, e o padrão é **Production**. É uma escolha de segurança: na dúvida, o programa se comporta como na estreia.

```bash
ASPNETCORE_ENVIRONMENT=Staging dotnet lavanderia.dll
```

> [!nao] Development em produção
>
> Ligar o servidor de verdade como `Development` "só para ver o erro" mostra ao mundo caminhos, trechos de código e às vezes dados de conexão. Para ver o erro, leia o log.

> [!atencao] Poucos `if` de ambiente
>
> Cada `if (IsDevelopment())` é um caminho que **não foi testado** em produção. Prefira mudar por configuração: uma chave `Documentacao:Aberta` diz o que se quer, e o ambiente só escolhe o valor dela.
