> [!definicao]
>
> Os **modificadores de acesso** são palavras na frente de uma classe ou de um membro que dizem **quem pode usá-lo**. As principais são `public` (qualquer um), `internal` (o mesmo projeto), `protected` (a classe e as filhas) e `private` (só a própria classe).

> [!analogia] As portas da loja
>
> A **porta da rua** fica aberta: entra qualquer pessoa. A porta com a placa "**só funcionários**" deixa passar quem trabalha ali. E o **cofre** só a dona abre. Se a porta do cofre ficasse aberta, um dia faltaria dinheiro e ninguém saberia quem mexeu. Com ela fechada, a lista de suspeitos tem uma pessoa.

```animacao
portas-da-loja-cs
```

## Fechar o cofre

```csharp cofre.cs
Caixa caixa = new();
caixa.Receber(30m);
caixa.Receber(12.50m);
Console.WriteLine(caixa.Saldo);

class Caixa
{
    private decimal _saldo;

    public decimal Saldo => _saldo;

    public void Receber(decimal valor)
    {
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(valor);
        _saldo += valor;
    }
}
```

```bash
dotnet run cofre.cs
```

```text saída
42,50
```

De fora dá para **ver** o saldo e **receber** dinheiro. Mudar o saldo direto, não:

```csharp arrombar.cs
Caixa caixa = new();
caixa._saldo = 1_000_000m;

class Caixa
{
    private decimal _saldo = 0m;
    public decimal Saldo => _saldo;
}
```

```bash
dotnet run arrombar.cs
```

```text saída
arrombar.cs(2,7): error CS0122: 'Caixa._saldo' is inaccessible due to its protection level
```

*Inaccessible due to its protection level*: existe, mas não é para você. Se amanhã o saldo sair errado, o defeito está em **uma** classe, e não nas duzentas que usam o caixa. Esse cuidado tem nome: **encapsulamento**.

## A tabela completa

| Palavra | Quem alcança |
| --- | --- |
| `private` | Só a própria classe |
| `protected` | A classe e as que [herdam](/conceitos/heranca-em-csharp) dela |
| `internal` | Tudo o que está no mesmo projeto |
| `protected internal` | O mesmo projeto **ou** as filhas em outros projetos |
| `private protected` | As filhas que estão no mesmo projeto |
| `public` | Qualquer projeto |
| `file` | Só aquele arquivo. Vale para tipos |

"Projeto" aqui é o que vira um `.dll`. Uma [biblioteca](/conceitos/projeto-solucao-e-o-arquivo-csproj-em-csharp) usada por outros mostra só o que é `public`.

No dia a dia, três resolvem quase tudo: `private`, `internal` e `public`.

## Quando você não escreve nada

O C# escolhe o mais fechado que faz sentido:

```csharp padrao.cs
Console.WriteLine(typeof(Lavadora).IsPublic);
Console.WriteLine(typeof(Lavadora).GetMethod("Girar") is null);

class Lavadora
{
    void Girar() { }
}
```

```bash
dotnet run padrao.cs
```

```text saída
False
True
```

| Onde | O padrão é |
| --- | --- |
| Classe, record, interface ou enum soltos no arquivo | `internal` |
| Campo, método ou propriedade de uma classe | `private` |
| Membros de uma interface | `public` |
| Opções de um enum | `public` |

A segunda linha deu `True` porque a busca comum de métodos só vê os públicos, e `Girar` ficou privado.

## Duas portas na mesma propriedade

O `get` e o `set` podem ter acessos diferentes:

```csharp
public string Situacao { get; private set; } = "recebido";
```

Todo mundo lê, e só a classe muda. É a mistura mais comum em objetos de negócio, e está em [propriedades](/conceitos/propriedades-init-e-required-em-csharp).

## O buraco na parede

Fechar a porta e entregar a lista dá na mesma que deixar aberta:

```csharp buraco.cs
Pedido p = new();
p.Pecas.Add("sofá de três lugares");
Console.WriteLine(p.Pecas.Count);

class Pedido
{
    public List<string> Pecas { get; } = [];
}
```

```bash
dotnet run buraco.cs
```

```text saída
1
```

Ninguém pode **trocar** a lista, porque não há `set`. Mas qualquer um mexe **dentro** dela. Para mostrar sem deixar mexer, devolva uma vista só de leitura:

```csharp
private readonly List<string> _pecas = [];
public IReadOnlyList<string> Pecas => _pecas;
```

A palavra `readonly` no campo diz que ele só recebe valor na criação. Mais sobre as vistas em [IReadOnlyList](/conceitos/ienumerable-icollection-e-ireadonlylist-em-csharp).

```ramos
Que palavra eu ponho?
Só esta classe usa -> private
As filhas precisam -> protected
Outras classes do projeto usam -> internal
Faz parte do que entrego a outros projetos -> public
Não sei ainda -> private. Abrir depois não quebra ninguém
```

> [!nao] Isso é segurança?
>
> É organização. `private` impede enganos de quem programa, e não um ataque. Um código mal-intencionado que já roda na mesma máquina lê campos privados por [reflexão](/conceitos/reflexao-em-csharp). Senha não fica protegida por estar em um campo `private`.

> [!atencao] public por garantia
>
> Abrir tudo "para não dar trabalho" cobra a conta depois. Cada coisa pública pode estar sendo usada por alguém, e aí não dá mais para mudar o nome nem apagar. Fechar o que estava aberto quebra código. Abrir o que estava fechado, não.
