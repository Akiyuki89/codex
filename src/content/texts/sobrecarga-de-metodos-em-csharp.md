> [!definicao]
>
> **Sobrecarga** (*overload*) é ter dois ou mais métodos com o **mesmo nome** e **parâmetros diferentes**. Quem chama usa um nome só, e o compilador escolhe a versão certa olhando o que foi passado.

> [!analogia] O verbo passar
>
> Na lavanderia, "**passar**" serve para muita coisa. "Passa esta camisa": ferro morno, colarinho primeiro. "Passa esta cortina": vapor, pendurada. "Passa estas duas toalhas": dobra e prensa. Ninguém inventou três verbos. Quem ouve olha **o que chegou na mão** e sabe o que fazer.

```animacao
verbo-passar-serve-para-tudo-cs
```

## Um nome, três versões

```csharp passar.cs
Ferro.Passar("camisa");
Ferro.Passar("toalha", 2);
Ferro.Passar(1.5m);

static class Ferro
{
    public static void Passar(string peca) =>
        Console.WriteLine($"Passando: {peca}");

    public static void Passar(string peca, int quantas) =>
        Console.WriteLine($"Passando: {quantas} x {peca}");

    public static void Passar(decimal metros) =>
        Console.WriteLine($"Passando {metros} m de cortina");
}
```

```bash
dotnet run passar.cs
```

```text saída
Passando: camisa
Passando: 2 x toalha
Passando 1,5 m de cortina
```

Os métodos estão dentro de uma `static class`, que é uma caixa de ferramentas com nome. Isso foi preciso porque métodos soltos no arquivo, os [locais](/conceitos/metodos-locais-e-recursao-em-csharp), não aceitam sobrecarga.

## O que conta como diferente

O nome e os parâmetros formam a **assinatura**. Duas versões precisam de assinaturas diferentes:

| Diferença | Vale? |
| --- | --- |
| Quantidade de parâmetros | Sim |
| Tipo dos parâmetros | Sim |
| Ordem dos tipos | Sim |
| Só o **nome** do parâmetro | Não |
| Só o tipo de **retorno** | Não |

```csharp igual.cs
Console.WriteLine(Conta.Dobro(2));

static class Conta
{
    public static int Dobro(int n) => n * 2;
    public static decimal Dobro(int quanto) => quanto * 2m;
}
```

```bash
dotnet run igual.cs
```

```text saída
igual.cs(6,27): error CS0111: Type 'Conta' already defines a member called 'Dobro' with the same parameter types
```

Para quem chama, `Dobro(2)` serviria às duas. Não há como escolher.

## Como o compilador escolhe

Ele procura a versão que **combina melhor**, sem precisar converter. Se não houver, aceita uma conversão segura:

```csharp escolha.cs
Peso.Mostrar(5);
Peso.Mostrar(5.5);
Peso.Mostrar(5L);
Peso.Mostrar('a');

static class Peso
{
    public static void Mostrar(int n) => Console.WriteLine("versão int");
    public static void Mostrar(double n) => Console.WriteLine("versão double");
}
```

```bash
dotnet run escolha.cs
```

```text saída
versão int
versão double
versão double
versão int
```

O `5L` é `long`. Não cabe em `int` com segurança, e por isso foi para `double`. O `'a'` é um `char`, que por dentro é um número, e caiu em `int`. Essa última costuma surpreender.

## Quando ele não consegue escolher

```csharp ambigua.cs
Recibo.Imprimir(null);

static class Recibo
{
    public static void Imprimir(string? texto) { }
    public static void Imprimir(int[]? numeros) { }
}
```

```bash
dotnet run ambigua.cs
```

```text saída
ambigua.cs(1,8): error CS0121: The call is ambiguous between the following methods or properties: 'Recibo.Imprimir(string?)' and 'Recibo.Imprimir(int[]?)'
```

*The call is ambiguous*: `null` serve para os dois. Diga qual com um cast: `Recibo.Imprimir((string?)null)`.

## Uma versão aproveita a outra

Não copie o corpo. Faça a mais simples chamar a mais completa:

```csharp encadeia.cs
Console.WriteLine(Preco.Calcular(3));
Console.WriteLine(Preco.Calcular(3, 0.10m));

static class Preco
{
    public static decimal Calcular(int pecas) => Calcular(pecas, 0m);

    public static decimal Calcular(int pecas, decimal desconto) =>
        pecas * 9.50m * (1 - desconto);
}
```

```bash
dotnet run encadeia.cs
```

```text saída
28,50
25,6500
```

A conta existe em um lugar só.

```ramos
Sobrecarga ou parâmetro opcional?
Muda só um valor padrão -> Parâmetro opcional
Os tipos são diferentes -> Sobrecarga
É uma biblioteca usada por outros projetos -> Sobrecarga, que envelhece melhor
Os métodos fazem coisas diferentes -> Nomes diferentes
```

> [!nao] Você já usa
>
> `Console.WriteLine` tem quase vinte versões: para `int`, para `string`, para `decimal`, para nada. O editor mostra a contagem quando você abre o parêntese, e as setas do teclado passam de uma para outra.

> [!atencao] Mesmo nome, trabalhos diferentes
>
> Se `Salvar(Pedido)` grava no banco e `Salvar(string)` grava em um arquivo, o nome igual engana. A sobrecarga é para a **mesma tarefa** com entradas diferentes.
