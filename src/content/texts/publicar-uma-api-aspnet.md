> [!definicao]
>
> **Publicar** é preparar a API para sair da sua máquina. O `dotnet publish` compila em modo de entrega e junta, em **uma pasta**, o programa, as bibliotecas e as páginas. Essa pasta é o que vai para o servidor, e mais nada.

> [!analogia] O prato que sai da cozinha
>
> O cliente não recebe a panela, a faca e o livro de receitas. Recebe o **prato pronto**. A cozinha é o seu computador, com o SDK. O prato é a pasta publicada. E o sal vai **na mesa**: cada cliente põe o seu. É a configuração, que muda em cada lugar.

```animacao
prato-da-cozinha-cs
```

## Fazer a pasta

```csharp Program.cs
var app = WebApplication.Create(args);
app.MapGet("/", () => new
{
    ambiente = app.Environment.EnvironmentName,
    endereco = string.Join(", ", app.Urls),
    limite = app.Configuration.GetValue("Loja:LimiteDePecas", 10)
});
app.Run();
```

```json appsettings.json
{ "Logging": { "LogLevel": { "Default": "Warning" } }, "Loja": { "LimiteDePecas": 20 } }
```

```bash
dotnet publish -o saida
ls -1sh saida | sed 1d
```

```text saída
  Lavanderia -> saida/
 80K Lavanderia
4,0K Lavanderia.deps.json
8,0K Lavanderia.dll
 24K Lavanderia.pdb
4,0K Lavanderia.runtimeconfig.json
4,0K Lavanderia.staticwebassets.endpoints.json
4,0K appsettings.json
4,0K web.config
```

| Arquivo | É |
| --- | --- |
| `Lavanderia.dll` | O seu código |
| `Lavanderia` | Um atalho que liga o programa no Linux |
| `*.runtimeconfig.json` | Qual .NET ele pede |
| `*.deps.json` | A lista de bibliotecas |
| `*.pdb` | Os números de linha dos erros |
| `web.config` | Só serve para o IIS, no Windows |

## Ligar, com a configuração de fora

```bash
cd saida
ASPNETCORE_URLS=http://localhost:5000 Loja__LimiteDePecas=50 dotnet Lavanderia.dll &
sleep 2
curl -s localhost:5000; echo
kill %1
```

```text saída
{"ambiente":"Production","endereco":"http://localhost:5000","limite":50}
```

Duas surpresas boas. O ambiente virou **Production** sozinho: fora do `dotnet run`, esse é o padrão. E a variável venceu o arquivo, sem editar nada. Dois sublinhados, `__`, fazem o papel dos dois pontos.

## Com .NET no servidor, ou sem

| | Depende do .NET | Autossuficiente |
| --- | --- | --- |
| Comando | `dotnet publish` | `dotnet publish -r linux-x64 --self-contained` |
| Tamanho | Centenas de KB | Perto de 100 MB |
| Servidor precisa | Do **ASP.NET Core Runtime** | De nada |
| Correções de segurança do .NET | Atualize o servidor | **Publique de novo** |

Em container, a primeira é a mais comum, porque a imagem já traz o .NET.

## Os caminhos

```ramos
Onde a API vai morar?
Não quero cuidar de servidor -> Azure App Service, AWS, Render, Railway
Tenho um servidor Linux -> Nginx na frente, e systemd
A empresa usa containers -> Dockerfile ou dotnet publish para imagem
Servidor Windows -> IIS
```

## O que não pode ir junto

- `appsettings.Development.json` com senha. Segredo nenhum deveria estar em arquivo do projeto.
- A pasta `.git`, e o código-fonte.
- O certificado de desenvolvimento.

Confira com um `ls` na pasta. Leva cinco segundos.

## Trocar a versão sem susto

Ponha cada publicação em uma pasta **nova**, com a data ou o número, e mude um atalho para apontar para ela. Deu errado? Aponte de volta. Copiar por cima da pasta em uso mistura arquivos novos e velhos.

> [!nao] Compile uma vez
>
> A **mesma** pasta vai para o teste e, aprovada, para a produção. Compilar de novo para cada ambiente abre espaço para "no teste funcionava". O que muda entre eles é a configuração.

> [!atencao] Migração de banco
>
> Não rode `Migrate()` na partida quando há várias cópias: todas tentam ao mesmo tempo. Gere um **bundle** de migração com `dotnet ef migrations bundle`, e rode **uma vez**, antes de trocar a versão.
