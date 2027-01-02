> [!definicao]
>
> **Segredo** é tudo que dá acesso: senha do banco, chave de API, chave que assina tokens. A regra é curta: ele **nunca** fica no código. A pergunta deste artigo é onde, então, ele fica, e como a aplicação o lê.

> [!analogia] A chave da loja
>
> A chave não fica pendurada na porta com um barbante, nem na foto do cardápio. Fica com **quem abre a loja**. Em uma rede grande, há um **chaveiro central**: cada um retira a que precisa, e fica anotado quem pegou e quando. E o melhor dos casos é a porta que reconhece o **rosto** do gerente: não há chave para perder.

```animacao
chave-da-loja-cs
```

## Do pior ao melhor

| Lugar | Avaliação |
| --- | --- |
| No código ou no `appsettings.json` do Git | Nunca |
| Dentro da imagem do contêiner | Nunca: qualquer um com a imagem lê |
| [User-secrets](/conceitos/configuracao-appsettings-ambiente-e-segredos-no-aspnet) | Ótimo, **só** no seu computador |
| Variável de ambiente | Aceitável. Aparece em diagnósticos e em processos filhos |
| Arquivo montado, só de leitura | Bom. É o que o Kubernetes e o Docker fazem |
| Cofre: Key Vault, Secrets Manager, Vault | Muito bom: acesso controlado, registro e troca |
| Identidade gerenciada | O melhor: não há senha |

## O código é o mesmo

A configuração do .NET junta todas as fontes. A aplicação pede pelo nome, sem saber de onde veio. Aqui, um segredo em arquivo, como o Kubernetes entrega:

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);

builder.Configuration.AddKeyPerFile("/run/secrets", optional: true);
builder.Configuration.AddKeyPerFile(Path.Combine(AppContext.BaseDirectory, "segredos"), optional: true);

// falha na partida, e não na primeira venda
var conexao = builder.Configuration.GetConnectionString("Lavanderia")
    ?? throw new InvalidOperationException("Faltou o segredo ConnectionStrings:Lavanderia.");

var app = builder.Build();
app.MapGet("/", () => $"conectando com uma string de {conexao.Length} letras");   // o valor nunca aparece
app.Run();
```

```bash
ls segredos
curl -s localhost:5000/; echo
```

```text saída
ConnectionStrings__Lavanderia
conectando com uma string de 64 letras
```

O nome do arquivo é a chave, com `__` no lugar dos dois-pontos. O conteúdo é o valor.

## Com um cofre

Estes trechos seguem a documentação oficial, sem conta real:

```csharp trecho
// Azure Key Vault: entra com a identidade do servidor, sem senha nenhuma
builder.Configuration.AddAzureKeyVault(
    new Uri("https://lavanderia-cofre.vault.azure.net/"), new DefaultAzureCredential());
```

O pacote é `Azure.Extensions.AspNetCore.Configuration.Secrets`. No cofre, o nome usa dois hifens: `ConnectionStrings--Lavanderia`. Na AWS, o equivalente é o Secrets Manager, ou o Parameter Store.

## Não ter segredo

Com **identidade gerenciada**, o servidor prova quem é para a própria nuvem, e o banco o aceita sem senha. O token dura minutos e é renovado sozinho:

```csharp trecho
"Server=lavanderia.database.windows.net;Database=Lavanderia;Authentication=Active Directory Default"
```

No GitHub Actions, o mesmo princípio se chama OIDC: o fluxo publica na nuvem sem nenhuma chave guardada no repositório.

## Vazou, e agora?

**Nesta ordem**

```fluxo
Troque o segredo no serviço | Primeiro de tudo. O antigo deixa de valer
Publique com o novo | E confirme que está funcionando
Procure o uso indevido | Nos logs do serviço, desde a data do vazamento
Limpe o histórico, se quiser | Por higiene: as cópias já existem
Descubra como aconteceu | E ponha uma verificação no caminho
```

Robôs varrem o GitHub o tempo todo. Um segredo em repositório público é usado em **minutos**.

## Impedir antes

- `.gitignore` com `appsettings.*.local.json` e `*.env`.
- Uma ferramenta como o gitleaks, antes do commit e no CI.
- A proteção de envio do GitHub, que recusa *push* com segredos conhecidos.
- Um segredo **por ambiente**. O de teste não abre a produção.

> [!nao] O segredo no log
>
> `log.LogInformation("Conectando em {Conexao}", conexao)` joga a senha no sistema de logs, que muita gente lê. Escreva só o servidor e o banco, com `NpgsqlConnectionStringBuilder`.

> [!atencao] Ensaie a troca
>
> Trocar a senha do banco uma vez por ano, em pânico, dá errado. Aceite **duas** chaves válidas ao mesmo tempo, troque com calma e faça isso de rotina.
