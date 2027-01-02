> [!definicao]
>
> Um **método local** é criado **dentro** de outro e só existe ali. **Recursão** é quando um método **chama a si mesmo**, cada vez com um pedaço menor do problema, até sobrar um pedaço tão pequeno que a resposta é óbvia.

> [!analogia] Sacola dentro de sacola
>
> Chega uma sacola. Dentro há duas camisas e **outra sacola**. Dentro dela, uma meia e **mais uma**. Quantas peças são? A regra é uma só: "conte as peças desta sacola e, para cada sacola de dentro, **faça a mesma coisa**". Uma hora aparece uma sacola sem outras dentro, e a conta para. Essa última é o **caso base**.

```animacao
sacola-dentro-de-sacola-cs
```

## Método local

Quando um pedaço só interessa a um método, guarde-o lá dentro:

```csharp local.cs
Console.WriteLine(MontarRecibo("Célia", 28.50m));

string MontarRecibo(string nome, decimal total)
{
    return $"{Linha()}\n{nome}: R$ {total}\n{Linha()}";

    static string Linha() => new string('-', 20);
}
```

```bash
dotnet run local.cs
```

```text saída
--------------------
Célia: R$ 28,50
--------------------
```

`Linha` não existe fora de `MontarRecibo`. Quem lê sabe que não precisa procurar outros usos.

Um método local pode usar as variáveis do método em volta. A palavra `static` na frente **proíbe** isso, e é uma boa proteção: o que ele precisa tem que entrar pelos parênteses.

Os métodos que você vem escrevendo em arquivos de instruções soltas são, tecnicamente, métodos locais do `Main`.

## Recursão: o primeiro passo

Contar de trás para a frente, sem laço:

```csharp contagem.cs
Contar(3);

void Contar(int n)
{
    if (n == 0)
    {
        Console.WriteLine("Abriu!");
        return;
    }

    Console.WriteLine(n);
    Contar(n - 1);
}
```

```bash
dotnet run contagem.cs
```

```text saída
3
2
1
Abriu!
```

As duas partes obrigatórias estão ali:

- **caso base**: `n == 0`. Responde na hora e não chama ninguém;
- **passo**: `Contar(n - 1)`. Chama a si mesmo com algo **menor**.

## Onde ela brilha

Para contar de 3 a 1, um `for` é melhor. A recursão ganha quando o problema tem **níveis**, e não se sabe quantos. É o caso das sacolas:

```csharp sacolas.cs
var meias = new Sacola(1, []);
var pequena = new Sacola(2, [meias]);
var grande = new Sacola(4, [pequena, new Sacola(3, [])]);

Console.WriteLine(ContarPecas(grande));

int ContarPecas(Sacola s)
{
    int total = s.Pecas;

    foreach (Sacola dentro in s.Sacolas)
    {
        total += ContarPecas(dentro);
    }

    return total;
}

record Sacola(int Pecas, List<Sacola> Sacolas);
```

```bash
dotnet run sacolas.cs
```

```text saída
10
```

Quatro, mais três, mais duas, mais uma. Aqui o caso base está escondido: uma sacola sem outras dá **zero voltas** no `foreach`, e ninguém é chamado.

O `record` na última linha cria um tipo com dois dados. Ele tem um [artigo próprio](/conceitos/record-e-record-struct-em-csharp).

Pastas dentro de pastas, comentários com respostas, categorias com subcategorias: tudo isso é sacola dentro de sacola.

## Como o computador não se perde

Cada chamada ganha uma folha com as suas variáveis, e as folhas vão se **empilhando**. Quando uma termina, a folha sai, e a de baixo continua de onde parou:

```text
Contar(0)   <- a última a entrar, a primeira a sair
Contar(1)
Contar(2)
Contar(3)
```

Essa pilha tem tamanho limitado. Sem caso base, ela enche:

```csharp infinita.cs
int Afundar(int n) => 1 + Afundar(n + 1);

Console.WriteLine(Afundar(0));
```

```bash
dotnet run infinita.cs
```

```text saída
Stack overflow.
```

É o famoso **stack overflow**, o estouro da pilha. Em C# ele é fatal: encerra o programa na hora, e nem um `catch` segura.

## Laço ou recursão?

| | Laço | Recursão |
| --- | --- | --- |
| Lista simples | Melhor | Exagero |
| Dados em níveis | Possível, mais trabalhoso | Natural |
| Risco | Laço infinito | Estouro da pilha |
| Muitos milhares de passos | Tranquilo | Perigoso |

```ramos
O problema tem níveis dentro de níveis?
Não, é uma fila de itens -> Laço
Sim, e são poucos níveis, como pastas -> Recursão
Sim, e pode ter profundidade enorme ou vinda de fora -> Laço com uma Stack
```

> [!nao] E a recursão de cauda?
>
> Algumas linguagens transformam certas recursões em laço, sem gastar pilha. O compilador de C# não promete isso. Conte sempre com uma folha por chamada.

> [!atencao] O passo que não diminui
>
> `Contar(n)` no lugar de `Contar(n - 1)` nunca chega ao caso base. E `n == 0` não pega quem começa em `-1`: prefira `n <= 0`. Confira as duas coisas: **há parada?** e **cada passo chega mais perto dela?**
