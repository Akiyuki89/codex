> [!definicao]
>
> Uma **tupla** é um pacotinho de valores entre parênteses: `(28.50m, 3)`. Ela resolve um problema comum: um método só devolve **uma** coisa, e às vezes você precisa de duas.

> [!analogia] O troco e o recibo
>
> Você paga, e o caixa estende a mão com **duas coisas ao mesmo tempo**: o troco e o recibo. Ele não arruma uma caixa com laço só para isso. Põe um em cima do outro, e você separa: dinheiro na carteira, papel no bolso. A tupla é essa mão estendida. Serve para a entrega, e logo cada coisa vai para o seu lugar.

```animacao
troco-e-recibo-na-mesma-mao-cs
```

## Devolver dois valores

```csharp caixa.cs
var resultado = FecharConta(50m, 28.50m);

Console.WriteLine($"Troco: {resultado.troco}");
Console.WriteLine($"Recibo: {resultado.recibo}");

(decimal troco, string recibo) FecharConta(decimal pago, decimal total)
{
    return (pago - total, $"Pago R$ {pago}");
}
```

```bash
dotnet run caixa.cs
```

```text saída
Troco: 21,50
Recibo: Pago R$ 50
```

Onde ia o tipo de retorno há agora **dois tipos com nome**, entre parênteses. Os nomes `troco` e `recibo` aparecem no editor depois do ponto.

Sem os nomes, os itens se chamariam `Item1` e `Item2`. Compila, e ninguém entende uma semana depois. Dê nomes sempre.

## Separar na chegada

Quase sempre se quer cada coisa no seu lugar. Isso é **desestruturar**:

```csharp separar.cs
var (troco, recibo) = FecharConta(50m, 28.50m);
Console.WriteLine(troco);

var (_, soRecibo) = FecharConta(40m, 28.50m);
Console.WriteLine(soRecibo);

(decimal troco, string recibo) FecharConta(decimal pago, decimal total) =>
    (pago - total, $"Pago R$ {pago}");
```

```bash
dotnet run separar.cs
```

```text saída
21,50
Pago R$ 40
```

A ordem é que manda: o primeiro nome recebe o primeiro item. O `_` joga fora o que não interessa.

## Um exemplo útil: menor e maior

Uma passada só pela lista, dois resultados:

```csharp extremos.cs
decimal[] pesos = [7.2m, 3.1m, 9.8m, 5m];

var (menor, maior) = Extremos(pesos);
Console.WriteLine($"de {menor} a {maior} kg");

(decimal menor, decimal maior) Extremos(decimal[] valores)
{
    decimal menor = valores[0], maior = valores[0];

    foreach (decimal v in valores)
    {
        if (v < menor) menor = v;
        if (v > maior) maior = v;
    }

    return (menor, maior);
}
```

```bash
dotnet run extremos.cs
```

```text saída
de 3,1 a 9,8 kg
```

## Comparar e trocar

Tuplas se comparam pelo **conteúdo**, item por item:

```csharp comparar.cs
var a = (pecas: 3, tecido: "lã");
var b = (pecas: 3, tecido: "lã");

Console.WriteLine(a == b);
Console.WriteLine(a);

int x = 1, y = 2;
(x, y) = (y, x);
Console.WriteLine($"{x} {y}");
```

```bash
dotnet run comparar.cs
```

```text saída
True
(3, lã)
2 1
```

Por dentro, a tupla é um tipo **por valor**: o `=` copia o conteúdo.

Comparar pelo conteúdo permite usar uma tupla como chave composta, por exemplo `(ano, mes)` em um [dicionário](/conceitos/dictionary-achar-pela-chave-em-csharp). E ela também combina com `switch`:

```csharp decidir.cs
bool urgente = true;
bool delicada = true;

string plano = (urgente, delicada) switch
{
    (true, true) => "à mão, agora",
    (true, false) => "máquina rápida",
    (false, true) => "à mão, amanhã",
    _ => "fila normal"
};

Console.WriteLine(plano);
```

```bash
dotnet run decidir.cs
```

```text saída
à mão, agora
```

Quatro combinações em uma tabela, em vez de `if` dentro de `if`.

## Tupla ou tipo próprio?

```ramos
Onde este pacote vai circular?
Entre um método e quem o chamou, logo ali -> Tupla
Por vários arquivos do sistema -> record com nome
Tem mais de três itens -> record com nome
Precisa de regras, como "total não pode ser negativo" -> Classe ou record
```

Um tipo com nome aparece na busca, recebe comentário e evolui. A tupla é para entregas rápidas.

> [!nao] Tuple, com T maiúsculo
>
> Antes de 2017 existia a classe `Tuple<int, string>`, com `Item1` e `Item2`. Ela ainda está lá, em código antigo. A dos parênteses é outra, chamada `ValueTuple`, e é a que se usa hoje.

> [!atencao] Os nomes não viajam para o JSON
>
> Os nomes dos itens existem para o compilador e somem quando o programa roda. Se uma API devolver uma tupla, o JSON sai vazio, como `{}`, porque o serializador não olha campos. Em respostas de API, use sempre um `record`.
