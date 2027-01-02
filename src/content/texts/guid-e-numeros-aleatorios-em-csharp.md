> [!definicao]
>
> Um **Guid**, chamado também de UUID, é um código tão grande que duas máquinas criam os seus **sem combinar** e não se repetem. Já **Random** sorteia números para uso comum, e **RandomNumberGenerator** sorteia números que ninguém consegue adivinhar.

> [!analogia] O grão de areia
>
> Peça a mil pessoas que escolham, cada uma, **um grão de areia** de todas as praias do mundo. Ninguém combinou nada, e a chance de duas pegarem o mesmo é desprezível. Isso é um Guid. Agora, o **truque de cartas**: o mágico "embaralha", e quem conhece a ordem inicial sabe qual vem depois. Diverte a festa, e não serve para guardar o cofre. Isso é o `Random`.

```animacao
grao-de-areia-cs
```

## Guid

```csharp guid.cs
Guid a = Guid.NewGuid();
Guid b = Guid.NewGuid();

Console.WriteLine(a == b);
Console.WriteLine(a.ToString().Length);

Guid lido = Guid.Parse("0190a5d2-7c3e-7b1a-9f00-1234567890ab");
Console.WriteLine(lido);
Console.WriteLine($"{lido:N}");
Console.WriteLine(lido.Version);

Console.WriteLine(Guid.TryParse("pedido-7", out _));
Console.WriteLine(Guid.Empty);
```

```bash
dotnet run guid.cs
```

```text saída
False
36
0190a5d2-7c3e-7b1a-9f00-1234567890ab
0190a5d27c3e7b1a9f001234567890ab
7
False
00000000-0000-0000-0000-000000000000
```

O `Guid.Empty`, todo zerado, é o valor de quem esqueceu de preencher. Se ele aparece no banco, há um defeito.

## Em ordem de criação

O `NewGuid` é todo sorteado. Em uma tabela enorme, cada linha nova cai em um ponto diferente do [índice](/conceitos/indices-e-planos-de-consulta-com-ef-core), e o banco trabalha mais. Desde o .NET 9 há a versão 7, que **começa pela hora**:

```csharp ordem.cs
List<Guid> v7 = [];
List<Guid> v4 = [];

for (int i = 0; i < 20; i++)
{
    v7.Add(Guid.CreateVersion7(DateTimeOffset.UnixEpoch.AddSeconds(i)));
    v4.Add(Guid.NewGuid());
}

Console.WriteLine($"versão 7 em ordem? {v7.SequenceEqual(v7.Order())}");
Console.WriteLine($"versão 4 em ordem? {v4.SequenceEqual(v4.Order())}");
Console.WriteLine(v7[1].ToString()[..13]);
```

```bash
dotnet run ordem.cs
```

```text saída
versão 7 em ordem? True
versão 4 em ordem? False
00000000-03e8
```

A última linha é o começo do segundo Guid, criado um segundo depois do início de 1970: `3e8` é o jeito de escrever 1000, em milésimos de segundo, na base 16. Ou seja, **a hora fica à vista** de quem recebe o código.

No uso normal, chame `Guid.CreateVersion7()` sem parâmetro, e ele usa a hora de agora.

| | Número em sequência | Guid versão 4 | Guid versão 7 |
| --- | --- | --- | --- |
| Quem cria | O banco | Qualquer um | Qualquer um |
| Dá para adivinhar o próximo | Sim | Não | Muito difícil |
| Ordem no índice | Boa | Ruim | Boa |
| Conta quando foi criado | Mais ou menos | Não | **Sim** |
| Tamanho | 4 ou 8 bytes | 16 bytes | 16 bytes |
| Dá para ditar ao telefone | Sim | Não | Não |

## Sortear

```csharp sorteio.cs
Random r = new(42);

Console.WriteLine($"dados: {r.Next(1, 7)} {r.Next(1, 7)} {r.Next(1, 7)}");

string[] clientes = ["Célia", "Beto", "Ana", "Davi"];
Random outro = new(42);
Console.WriteLine($"de novo: {outro.Next(1, 7)} {outro.Next(1, 7)} {outro.Next(1, 7)}");

int dado = Random.Shared.Next(1, 7);
Console.WriteLine(dado is >= 1 and <= 6);

Random.Shared.Shuffle(clientes);
Console.WriteLine(clientes.Length);

string[] sorteados = Random.Shared.GetItems(clientes, 2);
Console.WriteLine(sorteados.Length);
```

```bash
dotnet run sorteio.cs
```

```text saída
dados: 5 1 1
de novo: 5 1 1
True
4
2
```

- `Next(1, 7)` vai de 1 a **6**. O limite de cima fica de fora.
- `42` é a **semente**. Com a mesma, a sequência se repete, o que é ótimo para testes, como mostra [testar tempo e sorte](/conceitos/testar-tempo-sorte-e-codigo-assincrono-no-dotnet).
- `Random.Shared` é um pronto, que pode ser usado por várias threads. É o indicado quando não se precisa de semente.
- `Shuffle` embaralha a própria coleção. `GetItems` sorteia, e **pode repetir** o mesmo item.

## Quando o sorteio é segredo

Um código de recuperação de senha sorteado com `Random` pode ser previsto por quem viu alguns anteriores. Para isso existe outro sorteador:

```csharp segredo.cs
using System.Security.Cryptography;

string codigo = RandomNumberGenerator.GetInt32(0, 1_000_000).ToString("D6");
Console.WriteLine(codigo.Length);

string token = RandomNumberGenerator.GetHexString(32);
Console.WriteLine(token.Length);

string cupom = RandomNumberGenerator.GetString("ABCDEFGHJKMNPQRSTUVWXYZ23456789", 8);
Console.WriteLine(cupom.Length);

byte[] chave = RandomNumberGenerator.GetBytes(32);
Console.WriteLine(chave.Length);
```

```bash
dotnet run segredo.cs
```

```text saída
6
32
8
32
```

Ele usa a fonte de sorteio do sistema operacional. No cupom, tirei `I`, `L`, `O`, `0` e `1`, que as pessoas confundem ao ler.

```ramos
Que sorteio eu uso?
Jogo, teste, dados de exemplo -> Random.Shared
Preciso que se repita igual -> new Random(semente)
Senha, token, código de confirmação, chave -> RandomNumberGenerator
Identificar um registro -> Guid.CreateVersion7
```

> [!nao] Quase impossível de repetir
>
> Um Guid versão 4 tem 122 bits sorteados. Criando um bilhão por segundo, levaria perto de um século para a chance de **uma** repetição chegar à metade.

> [!atencao] Guid não é senha
>
> Um endereço como `/recibos/3f2b...` é difícil de adivinhar, e mesmo assim vaza: fica no histórico, em logs, em mensagens encaminhadas. Quem tem o endereço entra. O Guid **identifica**. Quem decide se a pessoa pode ver é a [autorização](/conceitos/autorizacao-por-recurso-no-dotnet).
