> [!definicao]
>
> **IDisposable** é um contrato com um método, **Dispose**: "terminei, pode devolver". A instrução **using** chama o `Dispose` sozinha no fim do trecho, aconteça o que acontecer.

> [!analogia] A chave do banheiro do posto
>
> No posto de gasolina, o banheiro fica trancado. Você pede a **chave**, presa em um pedaço enorme de madeira. Existe uma só. Se você sair de viagem com ela no bolso, ninguém mais entra, e o dono só vai notar quando a fila dobrar a esquina. A chave vale pouco. O problema é que os outros estão **esperando**. O `using` é o barbante que puxa a chave de volta quando você sai.

```animacao
chave-do-banheiro-do-posto-cs
```

## Por que o .NET não faz isso sozinho

O [coletor de lixo](/conceitos/o-coletor-de-lixo-do-dotnet) recolhe **memória**, quando achar necessário. Talvez agora, talvez daqui a uma hora. Para memória, tudo bem. Mas um arquivo aberto impede outros de mexer nele, e o banco aceita um número limitado de conexões. Isso tem de voltar **na hora**.

## using na prática

```csharp bloco.cs
using (StreamWriter arquivo = new("recibo.txt"))
{
    arquivo.WriteLine("Célia, 4 camisas");
}

Console.WriteLine(File.ReadAllText("recibo.txt").Trim());
```

```bash
dotnet run bloco.cs
```

```text saída
Célia, 4 camisas
```

Ao sair das chaves, o arquivo é gravado e fechado. Sem o `using`, parte do texto poderia ficar parada na memória, e a leitura logo abaixo acharia um arquivo vazio.

A forma mais usada hoje não tem chaves. A devolução acontece no fim do bloco onde a variável mora:

```csharp
using var arquivo = new StreamWriter("recibo.txt");
arquivo.WriteLine("Célia, 4 camisas");
// fecha quando o método terminar
```

| Forma | Devolve quando | Use para |
| --- | --- | --- |
| `using (...) { }` | Na chave que fecha | Devolver logo, no meio do método |
| `using var x = ...;` | No fim do método ou bloco | O normal |

## Ver a devolução acontecer

Vamos escrever uma classe que empresta a chave e conta o que faz:

```csharp chave.cs
try
{
    using var banheiro = new Chave("banheiro");
    using var deposito = new Chave("depósito");

    Console.WriteLine("trabalhando...");
    throw new Exception("caiu a luz");
}
catch (Exception e)
{
    Console.WriteLine($"erro: {e.Message}");
}

sealed class Chave : IDisposable
{
    private readonly string _nome;

    public Chave(string nome)
    {
        _nome = nome;
        Console.WriteLine($"peguei a chave do {_nome}");
    }

    public void Dispose() => Console.WriteLine($"devolvi a chave do {_nome}");
}
```

```bash
dotnet run chave.cs
```

```text saída
peguei a chave do banheiro
peguei a chave do depósito
trabalhando...
devolvi a chave do depósito
devolvi a chave do banheiro
erro: caiu a luz
```

Dois pontos para notar:

- Deu erro no meio, e as duas chaves voltaram **antes** de o `catch` rodar.
- A ordem é a contrária da retirada. A última que entrou é a primeira a sair, porque ela pode depender da outra.

## O que o compilador escreve

O `using` é um atalho para `try` e `finally`:

```csharp
var banheiro = new Chave("banheiro");
try
{
    // o seu código
}
finally
{
    banheiro.Dispose();
}
```

O [finally](/conceitos/try-catch-e-finally-em-csharp) roda com erro ou sem erro. Escrever isso à mão em todo lugar é onde se esquece.

## Quando escrever o seu Dispose

Quase sempre, só quando a sua classe **guarda** alguém que é `IDisposable`:

```csharp diario.cs
using (Diario d = new("diario.txt"))
{
    d.Anotar("loja aberta");
}

Console.WriteLine(File.ReadAllLines("diario.txt").Length);

sealed class Diario(string caminho) : IDisposable
{
    private readonly StreamWriter _arquivo = new(caminho);

    public void Anotar(string linha) => _arquivo.WriteLine(linha);

    public void Dispose() => _arquivo.Dispose();
}
```

```bash
dotnet run diario.cs
```

```text saída
1
```

Com a classe `sealed`, uma linha resolve. Na internet há um modelo comprido, com `Dispose(bool)` e `~Diario()`. Ele só é necessário para quem lida direto com recursos do sistema operacional, o que é raro.

## Com await

Algumas devoluções demoram, como gravar o que falta na rede. Esses tipos cumprem `IAsyncDisposable`, e a palavra ganha um `await` na frente:

```csharp
await using var conexao = await AbrirConexao();
```

O `await` é assunto do módulo de [código assíncrono](/conceitos/async-await-e-task-no-dotnet).

```ramos
Preciso de using?
Eu criei com new, e o tipo é IDisposable -> Sim
Recebi pronto de outra pessoa ou do framework -> Não. Quem criou devolve
É HttpClient em um servidor -> Não crie um por chamada. Use a IHttpClientFactory
Não sei se é IDisposable -> Escreva using. Se não for, o compilador recusa
```

> [!nao] A outra palavra using
>
> No alto do arquivo, `using System.Text;` abre um [namespace](/conceitos/classes-parciais-e-organizacao-em-csharp). É a mesma palavra para outra coisa. Pelo lugar se sabe qual é.

> [!atencao] Devolver e continuar usando
>
> Um método que faz `using var arquivo = ...` e depois `return arquivo;` entrega uma chave que já foi devolvida. Quem recebe leva um `ObjectDisposedException`. Se o objeto vai para fora, quem faz o `using` é quem **recebe**.
