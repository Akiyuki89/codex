> [!definicao]
>
> A `string` vem com dezenas de ferramentas: limpar espaços, procurar, trocar, cortar, juntar. Todas têm uma coisa em comum: **não mexem no texto original**. Elas devolvem um texto novo.

> [!analogia] O nome bordado
>
> No bolso do uniforme está bordado **RUTH**, com a linha já cortada e arrematada. Não dá para trocar só o H. Quem quer **RUTE** borda **outro bolso**. O antigo continua como estava, até alguém jogar fora. Textos em C# são bordados assim: ninguém desmancha ponto, só se borda de novo.

```animacao
bolso-bordado-de-novo-cs
```

## O engano que todo mundo comete

```csharp bordado.cs
string nome = "  ruth  ";

nome.Trim();
Console.WriteLine($"[{nome}]");

nome = nome.Trim();
Console.WriteLine($"[{nome}]");
```

```bash
dotnet run bordado.cs
```

```text saída
[  ruth  ]
[ruth]
```

`Trim()` tira os espaços das pontas. Na primeira vez, o texto limpo foi criado e **jogado fora**, porque ninguém o guardou. Na segunda, `nome =` guardou o novo.

Essa característica se chama **imutabilidade**. Ela tem uma vantagem: você pode entregar um texto para qualquer parte do programa sem medo de que o alterem.

## Limpar e mudar o aspecto

```csharp limpar.cs
string digitado = "  Camisa Branca ";

Console.WriteLine(digitado.Trim().ToUpper());
Console.WriteLine(digitado.Trim().ToLower());
Console.WriteLine(digitado.Trim().Replace("Branca", "Azul"));
Console.WriteLine("7".PadLeft(4, '0'));
```

```bash
dotnet run limpar.cs
```

```text saída
CAMISA BRANCA
camisa branca
Camisa Azul
0007
```

Como cada método devolve um texto, dá para **encadear**: limpe, *depois* passe para maiúsculas. Lê-se da esquerda para a direita.

`PadLeft` completa até chegar ao tamanho pedido. Serve para números de etiqueta.

## Procurar

```csharp procurar.cs
string etiqueta = "PED-2027-0042";

Console.WriteLine(etiqueta.StartsWith("PED"));
Console.WriteLine(etiqueta.Contains("2027"));
Console.WriteLine(etiqueta.IndexOf('-'));
Console.WriteLine(etiqueta.IndexOf("XYZ"));
```

```bash
dotnet run procurar.cs
```

```text saída
True
True
3
-1
```

`IndexOf` diz a **posição**, contando do zero. Se não achar, responde `-1`. Confira esse `-1` antes de usar a posição para cortar.

## Recortar

```csharp recortar.cs
string etiqueta = "PED-2027-0042";

Console.WriteLine(etiqueta.Substring(4, 4));
Console.WriteLine(etiqueta[4..8]);
Console.WriteLine(etiqueta[^4..]);
```

```bash
dotnet run recortar.cs
```

```text saída
2027
2027
0042
```

- `Substring(4, 4)`: a partir da posição 4, pegue 4 caracteres.
- `[4..8]`: da posição 4 até **antes** da 8. Dá o mesmo resultado.
- `[^4..]`: os quatro **últimos**. O `^` conta de trás para a frente.

Os colchetes com `..` estão explicados em [índices e intervalos](/conceitos/indices-e-intervalos-em-csharp).

## Cortar em pedaços e juntar

```csharp pedacos.cs
string linha = "camisa; calça ; vestido";

string[] pecas = linha.Split(';', StringSplitOptions.TrimEntries);

Console.WriteLine(pecas.Length);
Console.WriteLine(pecas[1]);
Console.WriteLine(string.Join(" + ", pecas));
```

```bash
dotnet run pedacos.cs
```

```text saída
3
calça
camisa + calça + vestido
```

`Split` corta onde aparece o separador e devolve vários textos. A opção `TrimEntries` já limpa os espaços de cada um. `Join` faz o caminho contrário.

## Veio alguma coisa?

Um campo de formulário pode chegar nulo, vazio ou só com espaços. Uma ferramenta confere os três casos:

```csharp veio.cs
string? campo = "   ";

Console.WriteLine(string.IsNullOrEmpty(campo));
Console.WriteLine(string.IsNullOrWhiteSpace(campo));
```

```bash
dotnet run veio.cs
```

```text saída
False
True
```

Para dados digitados por gente, prefira a segunda.

## Tabela de bolso

| Quero | Uso |
| --- | --- |
| Tirar espaços das pontas | `Trim()` |
| Saber o tamanho | `Length` |
| Saber se contém | `Contains("x")` |
| Trocar | `Replace("a", "b")` |
| Cortar em pedaços | `Split(',')` |
| Juntar | `string.Join(", ", lista)` |
| Repetir um caractere | `new string('-', 20)` |
| Inserir no meio | `Insert(3, "x")` |
| Apagar um trecho | `Remove(3, 2)` |

> [!nao] Montar um texto em um laço
>
> Como cada `+` cria um texto novo, emendar milhares de vezes é lento. Para isso existe o [StringBuilder](/conceitos/textos-longos-raw-strings-e-stringbuilder-em-csharp).

> [!atencao] Recortar fora dos limites
>
> `"abc".Substring(0, 5)` derruba o programa com `ArgumentOutOfRangeException`. Confira `Length` antes de cortar qualquer texto que veio de fora.
