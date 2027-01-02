> [!definicao]
>
> Uma **interface** é um **contrato**: uma lista de métodos e propriedades que a classe promete ter. Ela não diz **como** se faz. Quem recebe um objeto pela interface sabe o que pode pedir, e não precisa saber de quem está pedindo.

> [!analogia] A carteira de motorista
>
> Rute precisa de alguém para dirigir a caminhonete. O anúncio não diz "procuro o João". Diz: "**precisa ter carteira B**". Serve o João, serve a Marta, serve alguém que ela nunca viu. Cada um segura o volante do seu jeito. A carteira é a interface. Ela não ensina a dirigir: **garante** que a pessoa sabe.

```animacao
carteira-de-motorista-cs
```

## O contrato e quem cumpre

```csharp avisos.cs
IAvisador[] avisadores = [new PorTelefone(), new PorMensagem()];

foreach (IAvisador a in avisadores)
{
    a.Avisar("Célia", "roupa pronta");
}

interface IAvisador
{
    void Avisar(string cliente, string texto);
}

class PorTelefone : IAvisador
{
    public void Avisar(string cliente, string texto)
        => Console.WriteLine($"Ligando para {cliente}: {texto}");
}

class PorMensagem : IAvisador
{
    public void Avisar(string cliente, string texto)
        => Console.WriteLine($"[mensagem] {cliente}, {texto}");
}
```

```bash
dotnet run avisos.cs
```

```text saída
Ligando para Célia: roupa pronta
[mensagem] Célia, roupa pronta
```

- `interface IAvisador` tem só a assinatura, sem corpo.
- `: IAvisador` é a mesma escrita da herança. Aqui se lê "cumpre o contrato".
- Os métodos que cumprem têm de ser `public`, e não levam `override`.

As duas classes não são parentes. O que as une é saber avisar.

Faltou um método? O compilador cobra:

```csharp falta.cs
interface IAvisador
{
    void Avisar(string cliente, string texto);
}

class PorCarta : IAvisador;
```

```bash
dotnet run falta.cs
```

```text saída
falta.cs(6,18): error CS0535: 'PorCarta' does not implement interface member 'IAvisador.Avisar(string, string)'
```

## Para que serve na prática: trocar a peça

Veja um balcão que **recebe** o avisador pronto:

```csharp balcao.cs
Balcao deVerdade = new(new PorMensagem());
deVerdade.Concluir("Beto");

Anotador falso = new();
Balcao deTeste = new(falso);
deTeste.Concluir("Ana");
Console.WriteLine($"No teste, avisou: {falso.Ultimo}");

class Balcao(IAvisador avisador)
{
    public void Concluir(string cliente) => avisador.Avisar(cliente, "pode buscar");
}

interface IAvisador
{
    void Avisar(string cliente, string texto);
}

class PorMensagem : IAvisador
{
    public void Avisar(string cliente, string texto)
        => Console.WriteLine($"[mensagem] {cliente}, {texto}");
}

class Anotador : IAvisador
{
    public string? Ultimo { get; private set; }
    public void Avisar(string cliente, string texto) => Ultimo = cliente;
}
```

```bash
dotnet run balcao.cs
```

```text saída
[mensagem] Beto, pode buscar
No teste, avisou: Ana
```

O `Balcao` não sabe se é mensagem, carta ou um caderninho de mentira. No teste, ninguém recebe mensagem de verdade. Trocar a peça sem abrir o balcão é a base de boa parte do que vem depois no curso, como a [injeção de dependência](/conceitos/injecao-de-dependencia-no-aspnet) e os [dublês de teste](/conceitos/dubles-com-nsubstitute-e-moq-no-dotnet).

## Mais de um contrato

Base só pode haver uma. Interfaces, quantas precisar:

```csharp
class Lavadora : Maquina, ILigavel, IComparable<Lavadora>
```

A base vem primeiro, e as interfaces, depois. Algumas que já vêm no .NET e você vai encontrar sempre:

| Interface | Promete |
| --- | --- |
| `IEnumerable<T>` | Dá para percorrer com `foreach` |
| `IDisposable` | [Tem algo a devolver](/conceitos/idisposable-e-a-instrucao-using-em-csharp) no fim |
| `IComparable<T>` | Sabe dizer quem vem antes, para ordenar |
| `IEquatable<T>` | Sabe dizer se dois são [iguais](/conceitos/igualdade-equals-gethashcode-em-csharp) |
| `IFormattable` | Aceita formatos, como `{x:N2}` |

## Cumprir só para quem pergunta pelo contrato

Quando dois contratos pedem o mesmo nome, ou quando você não quer mostrar o método na classe, escreva o nome da interface na frente:

```csharp explicita.cs
Totem t = new();
((IBalcao)t).Abrir();
((ICofre)t).Abrir();

interface IBalcao { void Abrir(); }
interface ICofre { void Abrir(); }

class Totem : IBalcao, ICofre
{
    void IBalcao.Abrir() => Console.WriteLine("Atendimento aberto");
    void ICofre.Abrir() => Console.WriteLine("Peça a senha da Rute");
}
```

```bash
dotnet run explicita.cs
```

```text saída
Atendimento aberto
Peça a senha da Rute
```

É a **implementação explícita**. `t.Abrir()` sozinho não compila: é preciso dizer em nome de qual contrato.

```ramos
Preciso de uma interface?
Há mais de um jeito de fazer, ou vai haver -> Sim
Fala com o mundo de fora: banco, e-mail, relógio -> Sim. O teste agradece
É uma classe de dados, como Pedido -> Não
Só existe um jeito, e é cálculo puro -> Não. Crie no dia em que precisar
```

> [!nao] Contratos pequenos
>
> Uma interface com quinze métodos é um contrato que ninguém consegue cumprir inteiro. Prefira várias com dois ou três. A razão está em [segregação de interfaces](/conceitos/segregacao-de-interfaces-em-csharp).

> [!atencao] Um I para cada classe
>
> Há projetos em que toda classe `Coisa` tem a sua `ICoisa`, com uma única implementação e nenhuma ideia de ter outra. Isso dobra os arquivos e não compra nada. Crie a interface quando houver uma **segunda peça**, real ou de teste.
