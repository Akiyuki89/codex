> [!definicao]
>
> Um **delegate** é uma variável que guarda um **método**. Você pode passá-lo adiante, e quem recebe chama quando quiser. Os dois prontos que resolvem quase tudo são **Func**, para métodos que devolvem algo, e **Action**, para os que só fazem.

> [!analogia] O cartão do encanador
>
> Rute não sabe consertar cano. Ela tem um **cartão** com o telefone de quem sabe. Entrega o cartão ao vigia e diz: "se vazar, **chame**". O vigia não conhece o encanador. Não sabe o nome nem como ele trabalha. Sabe ligar. Trocou de encanador? Troca-se o cartão, e o vigia nem percebe. Entregar o cartão **não** é chamar o encanador.

```animacao
cartao-do-encanador-cs
```

## Guardar um método

```csharp cartao.cs
Func<int, decimal> conta = PorPeca;
Console.WriteLine(conta(4));

conta = ComDesconto;
Console.WriteLine(conta(4));

static decimal PorPeca(int pecas) => pecas * 9.50m;
static decimal ComDesconto(int pecas) => pecas * 8m;
```

```bash
dotnet run cartao.cs
```

```text saída
38,00
32
```

Olhe a primeira linha: `PorPeca`, **sem parênteses**. Com parênteses, você chamaria o método. Sem eles, está entregando o cartão.

`Func<int, decimal>` lê-se "recebe um `int`, devolve um `decimal`". O **último** tipo é sempre o do retorno.

| Tipo | Método que cabe |
| --- | --- |
| `Action` | `void M()` |
| `Action<string>` | `void M(string a)` |
| `Action<string, int>` | `void M(string a, int b)` |
| `Func<decimal>` | `decimal M()` |
| `Func<int, decimal>` | `decimal M(int a)` |
| `Func<Peca, bool>` | `bool M(Peca p)`: uma pergunta de sim ou não |

## Entregar a outro método

Aqui está a utilidade: um método com uma parte **a ser preenchida** por quem chama.

```csharp vigia.cs
string[] cesto = ["camisa", "meia", "lençol", "calça"];

ParaCada(cesto, Comprida, Console.WriteLine);

static bool Comprida(string peca) => peca.Length > 5;

static void ParaCada(string[] itens, Func<string, bool> serve, Action<string> fazer)
{
    foreach (string item in itens)
    {
        if (serve(item)) fazer(item);
    }
}
```

```bash
dotnet run vigia.cs
```

```text saída
camisa
lençol
```

`ParaCada` cuida da parte repetitiva, que é percorrer. **Qual** item serve e **o que** fazer com ele vêm de fora. Até o `Console.WriteLine` foi entregue como um cartão.

É assim que funcionam o `Where` e o `Select` do [LINQ](/conceitos/o-que-e-linq).

Na prática, quase ninguém cria um método com nome só para isso. Escreve-se ali mesmo, com uma [lambda](/conceitos/lambdas-em-csharp): `ParaCada(cesto, p => p.Length > 5, Console.WriteLine)`.

## Um dicionário de ações

Um `switch` comprido que só escolhe o que chamar pode virar uma tabela:

```csharp tabela.cs
Dictionary<string, Func<decimal, decimal>> descontos = new()
{
    ["nenhum"] = Igual,
    ["estudante"] = Metade
};

Console.WriteLine(descontos["estudante"](40m));
Console.WriteLine(descontos["nenhum"](40m));

static decimal Igual(decimal v) => v;
static decimal Metade(decimal v) => v / 2;
```

```bash
dotnet run tabela.cs
```

```text saída
20
40
```

`descontos["estudante"]` devolve o método, e o `(40m)` em seguida o chama.

## Talvez não haja cartão

Um delegate é uma [referência](/conceitos/tipos-por-valor-e-por-referencia-em-csharp) e pode ser `null`. O costume é chamar com `Invoke` e a interrogação:

```csharp talvez.cs
Lavar(null);
Lavar(Avisar);

static void Lavar(Action? noFim)
{
    Console.WriteLine("lavando");
    noFim?.Invoke();
}

static void Avisar() => Console.WriteLine("terminou!");
```

```bash
dotnet run talvez.cs
```

```text saída
lavando
lavando
terminou!
```

## Vários no mesmo cartão

Com `+=`, um delegate guarda uma **fila** de métodos e chama todos, na ordem:

```csharp varios.cs
Action? fechar = ApagarLuz;
fechar += TrancarPorta;
fechar?.Invoke();

fechar -= ApagarLuz;
Console.WriteLine("--");
fechar?.Invoke();

static void ApagarLuz() => Console.WriteLine("apagar a luz");
static void TrancarPorta() => Console.WriteLine("trancar a porta");
```

```bash
dotnet run varios.cs
```

```text saída
apagar a luz
trancar a porta
--
trancar a porta
```

É o mecanismo por trás dos [eventos](/conceitos/eventos-em-csharp). Com `Func` a fila também funciona, mas só se recebe a resposta do **último**.

## Dar nome ao tipo

Antes de `Func` e `Action`, cada formato precisava de uma declaração, e ela ainda existe:

```csharp
delegate decimal RegraDeDesconto(decimal valor, int pecas);
```

Use quando os tipos sozinhos não explicam nada, ou quando há `ref` e `out` nos parâmetros.

```ramos
Delegate ou interface?
É uma ação só, curta -> Func ou Action
São duas ou mais ações que andam juntas -> Interface
Precisa guardar dados entre uma chamada e outra -> Interface, com uma classe
Será escolhido por configuração, com injeção -> Interface
```

> [!nao] E Predicate?
>
> `Predicate<T>` é o mesmo que `Func<T, bool>`, de uma época anterior. Aparece em métodos da `List`, como `RemoveAll` e `Find`. Uma lambda serve nos dois.

> [!atencao] O parêntese a mais
>
> `Lavar(Avisar())` chama `Avisar` **antes** e tenta entregar o resultado. Se ele não devolve nada, o compilador recusa. Mas, se `Avisar` devolvesse um `Action`, compilaria, e o aviso tocaria na hora errada. Entregar é sem parênteses.
