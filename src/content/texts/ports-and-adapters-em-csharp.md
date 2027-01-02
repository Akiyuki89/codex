> [!definicao]
>
> Em **portas e adaptadores**, também chamada de **hexagonal**, o sistema tem um miolo cercado de **portas**, que são interfaces. Cada porta recebe um **adaptador**: HTTP, terminal, PostgreSQL, arquivo. O miolo não sabe qual está encaixado.

> [!analogia] O adaptador de viagem
>
> Seu carregador tem um plugue. Na Inglaterra, a parede é outra. Você não troca o carregador nem a parede: põe um **adaptador** no meio. Ele **não carrega** o celular, não decide a voltagem, não faz nada de esperto. Só deixa um lado falar com o outro. Cada país, um adaptador; o carregador, sempre o mesmo.

```animacao
adaptador-de-viagem-cs
```

## Dois lados

| | Porta de **entrada** | Porta de **saída** |
| --- | --- | --- |
| Direção | Alguém de fora **usa** o sistema | O sistema **usa** alguém de fora |
| Exemplos | HTTP, terminal, fila, teste | Banco, e-mail, pagamento |
| Quem implementa a interface | O miolo | O adaptador |

## O mesmo miolo, dois países

```csharp consulta.cs
// ---------- adaptadores de saída: escolha um
IFrete frete = Environment.GetEnvironmentVariable("FRETE") == "parceira" ? new FreteDaParceira() : new FreteDaTabela();
IOrcamento orcamento = new Orcamento(frete);

// ---------- adaptadores de entrada: escolha um
if (args is ["--csv", var arquivo])
    foreach (var linha in File.ReadLines(arquivo))
    {
        var c = linha.Split(',');
        Console.WriteLine($"{linha} => {orcamento.Calcular(decimal.Parse(c[0]), c[1]):0.00}");
    }
else
    Console.WriteLine($"Ficou em R$ {orcamento.Calcular(decimal.Parse(args[0]), args[1]):0.00}");

// ---------- o miolo: portas e regra
interface IOrcamento { decimal Calcular(decimal quilos, string bairro); }   // porta de entrada
interface IFrete { decimal Para(string bairro); }                          // porta de saída

class Orcamento(IFrete frete) : IOrcamento
{
    public decimal Calcular(decimal quilos, string bairro)
    {
        var lavagem = Math.Max(quilos * 7m, 15m);
        return lavagem >= 100m ? lavagem : lavagem + frete.Para(bairro);   // entrega grátis acima de cem
    }
}

// ---------- adaptadores de saída
class FreteDaTabela : IFrete { public decimal Para(string bairro) => bairro == "Centro" ? 5m : 12m; }

class FreteDaParceira : IFrete   // a empresa de fora fala em centavos e em inglês
{
    static string Cotar(string zone) => zone == "Centro" ? """{"cents": 450}""" : """{"cents": 990}""";
    public decimal Para(string bairro)
    {
        using var json = System.Text.Json.JsonDocument.Parse(Cotar(bairro));
        return json.RootElement.GetProperty("cents").GetInt32() / 100m;   // traduz, e mais nada
    }
}
```

```bash
dotnet run consulta.cs -- 4 Centro
FRETE=parceira dotnet run consulta.cs -- 4 Centro
printf '4,Centro\n4,Norte\n20,Norte\n' > lista.csv
dotnet run consulta.cs -- --csv lista.csv
```

```text saída
Ficou em R$ 33,00
Ficou em R$ 32,50
4,Centro => 33,00
4,Norte => 40,00
20,Norte => 140,00
```

Duas entradas e duas saídas dão quatro combinações, e a regra da entrega grátis foi escrita **uma vez**.

## O adaptador traduz

`FreteDaParceira` transforma centavos em reais e o JSON deles em um `decimal` nosso. Se a empresa mudar o formato, **um** arquivo muda. Dentro do miolo ninguém jamais ouviu falar em `cents`.

Já a frase "acima de cem, entrega grátis" não pode estar em um adaptador. Ela valeria para uma parceira e não para a outra.

## Hexagonal, limpa, cebola

São parentes, com a mesma ideia: **dependências apontam para dentro**. A cebola e a limpa desenham anéis dentro do miolo. A hexagonal quase não fala do interior, e olha para a **borda**: quem entra, quem sai. O número seis não quer dizer nada.

## Testar

| Parte | Teste |
| --- | --- |
| Miolo | De unidade, com adaptadores de mentira |
| Adaptador de banco | De integração, com [banco real](/conceitos/testar-com-banco-real-usando-testcontainers-no-dotnet) |
| Adaptador HTTP | Com o [WebApplicationFactory](/conceitos/testar-a-api-com-webapplicationfactory-no-dotnet) |
| Serviço de terceiros | Contra respostas gravadas, e às vezes contra o ambiente de testes deles |

> [!nao] Porta com sotaque
>
> `Task<HttpResponseMessage> Cotar(…)` na interface trouxe o HTTP para dentro. Uma porta boa pode ser implementada com um lápis e um caderno: `decimal Para(string bairro)`.

> [!atencao] Nem tudo é porta
>
> `File.ReadAllText` em um programinha interno não precisa de tomada. Ponha portas onde há **dois lados possíveis** hoje, contando o teste como um deles.
