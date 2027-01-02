> [!definicao]
>
> **Injeção de SQL** acontece quando o programa **cola** um texto vindo de fora dentro de um comando para o banco. O banco não sabe qual parte era ordem sua e qual era dado do visitante. Com **parâmetros**, os dois vão separados, e a dúvida deixa de existir.

> [!analogia] O bilhete para a cozinha
>
> O garçom escreve no bilhete tudo o que o cliente fala, sem aspas. Um cliente diz: "sopa. **E pode fechar a cozinha**". A cozinheira lê o bilhete inteiro como ordem, e fecha. Com um **formulário**, há um quadrado para "nome do prato". O que estiver ali é lido como nome de prato, por mais estranho que seja. O máximo que acontece é ouvir "não temos esse prato".

```animacao
bilhete-da-cozinha-cs
```

## O mesmo pedido, dos dois jeitos

Um cliente se chama **O'Brien**. Nada de má intenção, só um apóstrofo no nome. Ele já basta para mostrar a falha:

```csharp nomes.cs
#:package Npgsql@10.*
using Npgsql;

await using var banco = NpgsqlDataSource.Create("Host=localhost;Database=lavanderia;Username=rute;Password=segredo");
await using (var c = banco.CreateCommand("CREATE TABLE clientes (nome text); INSERT INTO clientes VALUES ('O''Brien'), ('Ana')"))
    await c.ExecuteNonQueryAsync();

var nome = "O'Brien";

// colado: o apóstrofo do nome fecha o texto antes da hora
var colado = "SELECT count(*) FROM clientes WHERE nome = '" + nome + "'";
Console.WriteLine($"o banco recebeu: {colado}");
try
{
    await using var c = banco.CreateCommand(colado);
    Console.WriteLine(await c.ExecuteScalarAsync());
}
catch (PostgresException erro) { Console.WriteLine($"erro: {erro.MessageText}"); }

// com parâmetro: a ordem é fixa, e o valor vai à parte
await using var certo = banco.CreateCommand("SELECT count(*) FROM clientes WHERE nome = $1");
certo.Parameters.AddWithValue(nome);
Console.WriteLine($"o banco recebeu: {certo.CommandText}");
Console.WriteLine($"achou: {await certo.ExecuteScalarAsync()}");
```

O resultado:

```text saída
o banco recebeu: SELECT count(*) FROM clientes WHERE nome = 'O'Brien'
erro: syntax error at or near "Brien"
o banco recebeu: SELECT count(*) FROM clientes WHERE nome = $1
achou: 1
```

No primeiro caso, **um pedaço do nome virou comando**. O banco tentou entendê-lo e reclamou. Alguém mal-intencionado escolheria um texto que o banco entendesse, e leria ou apagaria o que quisesse. No segundo, o nome nunca é lido como comando.

## Onde você já está protegido

| Código | Seguro? |
| --- | --- |
| LINQ no EF Core | Sim |
| `FromSql($"… {valor}")` | Sim: o EF transforma em parâmetro |
| `FromSqlRaw("… {0}", valor)` | Sim |
| Dapper com objeto de parâmetros | Sim |
| `FromSqlRaw($"… {valor}")` | **Não** |
| `"… '" + valor + "'"` em qualquer lugar | **Não** |
| `string.Format` e `Replace("'", "''")` | **Não** |

A diferença entre a segunda linha e a quinta é uma palavra, `Raw`. O compilador avisa com `EF1002`. Transforme o aviso em erro no projeto:

```xml trecho do Lavanderia.csproj
<PropertyGroup>
  <WarningsAsErrors>EF1002;EF1003;CA2100</WarningsAsErrors>
</PropertyGroup>
```

## O que não pode ser parâmetro

Nome de tabela, de coluna e a palavra `DESC` fazem parte da **ordem**. Se a tela escolhe a ordenação, traduza por uma lista sua:

```csharp trecho
var coluna = pedido.Ordem switch
{
    "nome" => "nome",
    "data" => "criado_em",
    _ => "id",          // qualquer outra coisa cai aqui
};
var sql = $"SELECT * FROM clientes ORDER BY {coluna}";   // só textos seus entram
```

O que veio de fora **escolheu**, e não escreveu.

## Camadas extras

- O usuário do banco usado pela API **não** precisa apagar tabelas. Dê só o necessário.
- Mensagem de erro do banco fica no log, e não na resposta.
- Um aumento de erros de sintaxe SQL no log é um sinal: alguém pode estar procurando a falha.

> [!nao] "Eu valido a entrada"
>
> Validar ajuda e não substitui. O nome O'Brien é válido, e precisa ser aceito. Quem resolve é o parâmetro. A validação cuida de outra coisa: se o dado faz sentido.

> [!atencao] Vale para outros comandos
>
> O mesmo erro aparece ao montar comandos do sistema, caminhos de arquivo, consultas de MongoDB e LDAP. A regra é igual em todos: **ordem de um lado, dado do outro**. Para programas, use `ProcessStartInfo.ArgumentList` em vez de uma frase montada.
