> [!definicao]
>
> Desde o C# 8, uma interface pode trazer métodos **com corpo**: uma resposta pronta para quem não escrever a sua. E, desde o C# 11, ela pode exigir membros **static**, que pertencem ao tipo, e não a um objeto.

> [!analogia] A regra nova do condomínio
>
> O regulamento do prédio já tem dez anos e quarenta moradores assinaram. Um dia o síndico acrescenta: "encomendas: **quem não disser nada, a portaria recebe**". Ninguém precisou assinar de novo. O morador do 52 prefere receber em casa e avisou. Para os outros, vale o padrão. Se a regra nova fosse "todos **devem** apresentar um plano de encomendas", haveria quarenta moradores irregulares na manhã seguinte.

```animacao
regra-nova-do-condominio-cs
```

## Crescer sem quebrar

O contrato `IAvisador` já é cumprido por várias classes. Você quer uma versão urgente:

```csharp urgente.cs
IAvisador telefone = new PorTelefone();
IAvisador mensagem = new PorMensagem();

telefone.AvisarUrgente("Célia", "venha hoje");
mensagem.AvisarUrgente("Beto", "venha hoje");

interface IAvisador
{
    void Avisar(string cliente, string texto);

    void AvisarUrgente(string cliente, string texto)
        => Avisar(cliente, $"URGENTE: {texto}");
}

class PorTelefone : IAvisador
{
    public void Avisar(string cliente, string texto)
        => Console.WriteLine($"Ligando para {cliente}: {texto}");
}

class PorMensagem : IAvisador
{
    public void Avisar(string cliente, string texto)
        => Console.WriteLine($"[mensagem] {cliente}: {texto}");

    public void AvisarUrgente(string cliente, string texto)
        => Console.WriteLine($"[mensagem com alarme] {cliente}: {texto}");
}
```

```bash
dotnet run urgente.cs
```

```text saída
Ligando para Célia: URGENTE: venha hoje
[mensagem com alarme] Beto: venha hoje
```

`PorTelefone` não sabe que o método existe e usa a resposta do contrato. `PorMensagem` tem um jeito melhor e escreveu o seu.

## Um detalhe que surpreende

O método padrão é **do contrato**, e não da classe. Com a variável do tipo da classe, ele não aparece:

```csharp some.cs
PorTelefone t = new();
t.AvisarUrgente("Célia");

interface IAvisador
{
    void AvisarUrgente(string cliente) => Console.WriteLine($"URGENTE: {cliente}");
}

class PorTelefone : IAvisador;
```

```bash
dotnet run some.cs
```

```text saída
some.cs(2,3): error CS1061: 'PorTelefone' does not contain a definition for 'AvisarUrgente' and no accessible 
```

Declare a variável como `IAvisador`, e funciona. Como quem usa interface costuma recebê-la já com esse tipo, isso atrapalha pouco.

## static abstract: cobrar do tipo

Às vezes o que você precisa não é de um **objeto**, e sim de algo que o **tipo** sabe. Por exemplo, todo serviço tem um nome e sabe criar a si mesmo:

```csharp tipo.cs
Mostrar<Camisa>();
Mostrar<Edredom>();

static void Mostrar<T>() where T : IServico<T>
{
    T servico = T.Criar();
    Console.WriteLine($"{T.Nome}: {servico.Preco}");
}

interface IServico<T> where T : IServico<T>
{
    static abstract string Nome { get; }
    static abstract T Criar();
    decimal Preco { get; }
}

class Camisa : IServico<Camisa>
{
    public static string Nome => "camisa";
    public static Camisa Criar() => new();
    public decimal Preco => 9.50m;
}

class Edredom : IServico<Edredom>
{
    public static string Nome => "edredom";
    public static Edredom Criar() => new();
    public decimal Preco => 45m;
}
```

```bash
dotnet run tipo.cs
```

```text saída
camisa: 9,50
edredom: 45
```

`T.Nome` é lido **sem criar** nenhum objeto. O `where T : IServico<T>` diz que `T` precisa cumprir o contrato, e o assunto é de [restrições de genéricos](/conceitos/restricoes-de-genericos-em-csharp).

Parece coisa rara, e no dia a dia é. Mas o .NET inteiro usa isso por dentro: é assim que `int.Parse` e `decimal.Parse` cumprem o mesmo contrato, `IParsable<T>`, e que se escreve uma soma que serve para qualquer número, na [matemática genérica](/conceitos/matematica-generica-em-csharp).

## Quadro dos membros

| Membro da interface | A classe é obrigada a escrever? |
| --- | --- |
| `void Avisar();` | Sim |
| `void Avisar() { ... }` | Não. Tem resposta padrão |
| `static abstract T Criar();` | Sim, como `static` |
| `static virtual int X => 1;` | Não. Tem resposta padrão, também static |
| `static int Y => 2;` | Não escreve. É um membro comum, que mora na interface |
| Campo, como `int _total;` | Não existe: interface não guarda dados de objeto |

```ramos
Quando pôr corpo na interface?
O contrato já é usado e precisa crescer -> Sim
A resposta sai dos outros membros do contrato -> Sim
Precisa guardar dados -> Não. Classe abstrata
É um contrato novo, com um só que cumpre -> Não. Escreva na classe
```

> [!nao] Extensão resolve também
>
> Outro jeito de dar um método a todos que cumprem um contrato é o [método de extensão](/conceitos/metodos-de-extensao-em-csharp). A diferença: a classe **não** consegue trocar uma extensão por uma versão melhor. O membro padrão, consegue.

> [!atencao] Interface que virou classe
>
> Com corpo permitido, dá vontade de pôr regra de negócio na interface. Quem lê procura o código na classe e não acha. Mantenha os membros padrão curtos, de preferência uma linha que chama outro membro.
