> [!definicao]
>
> **Configuração** é tudo o que muda entre o seu computador e o servidor: endereço do banco, porta, limites, chaves. Ela fica **fora do código**, e o ASP.NET junta várias fontes em um lugar só, o `IConfiguration`.

> [!analogia] Os bilhetes na geladeira
>
> Na geladeira há um papel impresso: "abrimos às 8h". Por cima, um bilhete a mão: "em dezembro, às 7h". E a Rute grita da cozinha: "hoje, às 9h!". Vale o **último recado**. Mas a **senha do cofre** nunca está na geladeira, porque toda visita passa por ela.

```animacao
bilhetes-na-geladeira-cs
```

## As fontes, da mais fraca à mais forte

| Ordem | Fonte | Para quê |
| --- | --- | --- |
| 1 | `appsettings.json` | Valores comuns a todos |
| 2 | `appsettings.Production.json` | O que muda naquele ambiente |
| 3 | User secrets | Senhas no **seu** computador, só em desenvolvimento |
| 4 | Variáveis de ambiente | O que o servidor define |
| 5 | Linha de comando | Ajuste de última hora |

Cada uma cobre a anterior **só no que repetir**. O resto continua valendo.

## Ver a pilha funcionando

```json appsettings.json
{
  "Lavanderia": {
    "Nome": "Lavanderia da Rute",
    "MaximoDePecas": 30
  }
}
```

```csharp Program.cs
var app = WebApplication.Create(args);

app.MapGet("/", (IConfiguration config) =>
    $"{config["Lavanderia:Nome"]}, até {config.GetValue<int>("Lavanderia:MaximoDePecas")} peças\n");

app.Run();
```

```bash
curl -s localhost:5000
```

Só com o arquivo:

```text saída
Lavanderia da Rute, até 30 peças
```

Agora, ligando com uma variável de ambiente:

```text Lavanderia__MaximoDePecas=50
Lavanderia da Rute, até 50 peças
```

O nome da loja continuou vindo do arquivo. Só o número foi coberto.

No código e no JSON, os níveis se separam com **dois-pontos**. Nas variáveis de ambiente, com **dois sublinhados** (`__`), porque muitos sistemas não aceitam dois-pontos no nome.

## Segredos no seu computador

O `appsettings.json` vai para o Git, e todo mundo que tem o projeto lê. Para a senha do banco de desenvolvimento, use os **user secrets**, que ficam em uma pasta do seu usuário, fora do projeto:

```bash
dotnet user-secrets init
dotnet user-secrets set "ConnectionStrings:Banco" "Host=localhost;Username=rute;Password=segredo"
dotnet user-secrets list
```

```text saída
Successfully saved ConnectionStrings:Banco to the secret store.
ConnectionStrings:Banco = Host=localhost;Username=rute;Password=segredo
```

No código, `builder.Configuration.GetConnectionString("Banco")` acha o valor sem saber de onde ele veio.

Os user secrets **não são criptografados**. Eles só evitam o acidente de mandar a senha para o Git. Em produção, o servidor entrega o segredo por variável de ambiente ou por um cofre, como mostra [Segredos em produção](/conceitos/segredos-em-producao-no-dotnet).

## Mudou o arquivo, e agora?

O ASP.NET percebe quando o `appsettings.json` é salvo e relê sozinho. Mas quem leu o valor uma vez e guardou continua com o antigo. O [padrão Options](/conceitos/o-padrao-options-no-aspnet) mostra como ler sempre o atual. Variáveis de ambiente não mudam com o programa ligado: é preciso reiniciar.

> [!nao] Texto solto pelo código
>
> Espalhar `config["Lavanderia:MaximoDePecas"]` por vinte arquivos é esperar o dia em que alguém escreve `MaximoDePeças` e recebe zero sem aviso. Leia em um lugar só, com tipos.

> [!atencao] Vazou, trocou
>
> Se uma senha foi para o Git, apagar o arquivo **não resolve**: ela continua no histórico. Troque a senha no serviço. Depois, limpe.
