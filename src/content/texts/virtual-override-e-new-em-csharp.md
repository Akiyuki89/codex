> [!definicao]
>
> **virtual** marca, na base, um método que as filhas podem trocar. **override** é a troca feita na filha. Com os dois, a mesma chamada faz coisas diferentes conforme o objeto. Isso se chama **polimorfismo**: "muitas formas".

> [!analogia] O aviso colado por cima
>
> No mural está escrito: "**Ao fechar: apague a luz**". Na sala das caldeiras, alguém colou **por cima** outro papel: "Ao fechar: apague a luz e feche o gás". Quem lê o mural ali vê só o novo. Isso é `override`. Agora imagine que, em vez de colar, a pessoa guardou o papel novo **em uma gaveta**. Quem sabe da gaveta lê um, e quem olha o mural lê o outro. Isso é `new`.

```animacao
aviso-colado-por-cima-cs
```

## Cada um do seu jeito

```csharp cobrar.cs
Servico[] servicos = [new Servico(), new Expresso(), new Mensal()];

foreach (Servico s in servicos)
{
    Console.WriteLine($"{s.Nome}: {s.Preco(10):N2}");
}

class Servico
{
    public virtual string Nome => "comum";
    public virtual decimal Preco(int pecas) => pecas * 9.50m;
}

class Expresso : Servico
{
    public override string Nome => "expresso";
    public override decimal Preco(int pecas) => base.Preco(pecas) * 1.5m;
}

class Mensal : Servico
{
    public override string Nome => "mensal";
    public override decimal Preco(int pecas) => 0m;
}
```

```bash
dotnet run cobrar.cs
```

```text saída
comum: 95,00
expresso: 142,50
mensal: 0,00
```

O laço não tem nenhum `if`. Ele pede o preço, e **o objeto** sabe responder. Se amanhã surgir o serviço `Hotel`, o laço continua como está.

`base.Preco(pecas)` chama a versão de cima. O expresso não repete a conta: usa a comum e acrescenta metade.

## Sem virtual, não troca

```csharp trava.cs
class Servico
{
    public decimal Taxa() => 5m;
}

class Expresso : Servico
{
    public override decimal Taxa() => 9m;
}
```

```bash
dotnet run trava.cs
```

```text saída
trava.cs(8,29): error CS0506: 'Expresso.Taxa()': cannot override inherited member 'Servico.Taxa()' because it is not marked virtual, abstract, or override
```

Quem escreveu a base decide o que pode ser trocado. Em Java é o contrário: lá todo método pode, a menos que se proíba.

## new: esconder sem trocar

Se você repete o nome e esquece o `override`, o compilador avisa, e o resultado engana:

```csharp esconder.cs
Expresso e = new();
Servico s = e;

Console.WriteLine($"visto como Expresso: {e.Taxa()}");
Console.WriteLine($"visto como Servico:  {s.Taxa()}");

class Servico
{
    public decimal Taxa() => 5m;
}

class Expresso : Servico
{
    public decimal Taxa() => 9m;
}
```

```bash
dotnet run esconder.cs
```

```text saída
esconder.cs(14,20): warning CS0108: 'Expresso.Taxa()' hides inherited member 'Servico.Taxa()'. Use the new keyword if hiding was intended.
visto como Expresso: 9
visto como Servico:  5
```

É **o mesmo objeto**, e ele deu duas respostas. Os dois métodos existem, e quem decide é o tipo da **variável**. O aviso CS0108 sugere escrever `new` se era isso mesmo que você queria. Quase nunca é.

| | `override` | `new` |
| --- | --- | --- |
| A base precisa de `virtual` | Sim | Não |
| O que faz | Troca o método | Cria outro com o mesmo nome |
| Quem decide a versão | O **objeto** | O tipo da **variável** |
| Uso | O normal | Raro: a base é de outra pessoa e ganhou um nome igual ao seu |

O `new` daqui não tem relação com o `new` que cria objetos. É a mesma palavra para duas coisas.

## Acrescentar em vez de trocar

O desenho mais útil é fazer a parte da base e somar a sua:

```csharp somar.cs
Maquina m = new LavadoraSeca();
m.Encerrar();

class Maquina
{
    public virtual void Encerrar() => Console.WriteLine("Desligando o motor");
}

class LavadoraSeca : Maquina
{
    public override void Encerrar()
    {
        Console.WriteLine("Fechando o gás");
        base.Encerrar();
    }
}
```

```bash
dotnet run somar.cs
```

```text saída
Fechando o gás
Desligando o motor
```

Esquecer o `base.Encerrar()` não dá erro nenhum: o motor apenas fica ligado. Se a parte da base é obrigatória, há uma saída melhor, com [classes abstratas](/conceitos/classes-abstratas-em-csharp).

> [!nao] O que já vem virtual
>
> Todo objeto herda de `object` três métodos prontos para trocar: `ToString`, `Equals` e `GetHashCode`. É com `override` que se ensina um objeto a [se apresentar](/conceitos/tostring-e-a-exibicao-de-objetos-em-csharp).

> [!atencao] virtual dentro do construtor
>
> O construtor da base roda **antes** do da filha. Se ele chama um método virtual, a versão da filha é executada com os dados dela ainda vazios, e surge um `null` onde parecia impossível. Não chame método virtual em construtor.
