> [!definicao]
>
> **Olá, mundo** é o nome que se dá ao primeiro programa em qualquer linguagem: ele só escreve uma frase na tela. Serve para provar que o computador entendeu você. Em C#, desde o .NET 10, ele cabe em **um arquivo com uma linha**.

> [!analogia] A placa ABERTO
>
> Rute comprou uma placa luminosa. A primeira coisa que fez foi ligar na tomada e ver acender a palavra **ABERTO**. A placa não lava roupa nenhuma. Mas, se ela acende, há luz, há fio e há tomada. Quando a sua frase aparece na tela, é porque o SDK, o arquivo e o terminal estão conversando.

```animacao
placa-que-acende-cs
```

## Escreva

Crie uma pasta para os estudos e, dentro dela, um arquivo chamado `ola.cs`. O final `.cs` avisa que é C#:

```csharp ola.cs
Console.WriteLine("Olá, mundo!");
```

No terminal, entre na pasta e rode:

```bash
dotnet run ola.cs
```

```text saída
Olá, mundo!
```

Pronto: você programou. A primeira vez demora um pouco, porque o .NET prepara o terreno. A segunda é rápida.

## Símbolo por símbolo

| Pedaço | O que é |
| --- | --- |
| `Console` | O terminal, a janela de texto |
| `.` | "Dentro de": abre a caixa de ferramentas do `Console` |
| `WriteLine` | A ferramenta: escreva uma linha |
| `( )` | Aqui dentro vai o que a ferramenta precisa |
| `"Olá, mundo!"` | Um texto. As aspas marcam começo e fim |
| `;` | Fim da ordem, como o ponto final de uma frase |

Em voz alta: "Console, escreva a linha *Olá, mundo!*".

Cada ferramenta com parênteses se chama **método**. Você vai usar centenas deles e, mais adiante, criar os seus.

## Uma ordem depois da outra

Várias linhas rodam **de cima para baixo**:

```csharp cartaz.cs
Console.WriteLine("LAVANDERIA DA RUTE");
Console.WriteLine();
Console.WriteLine("Lavar:  R$ 9,50");
Console.Write("Passar: ");
Console.WriteLine("R$ 4,00");
```

```bash
dotnet run cartaz.cs
```

```text saída
LAVANDERIA DA RUTE

Lavar:  R$ 9,50
Passar: R$ 4,00
```

Duas novidades ali. `WriteLine()` vazio pula uma linha. E `Write`, sem o *Line*, escreve e **fica na mesma linha**, esperando o resto.

## Os erros da primeira semana

Troque uma letra maiúscula por minúscula:

```csharp minuscula.cs
console.WriteLine("Olá!");
```

```bash
dotnet run minuscula.cs
```

```text saída
minuscula.cs(1,1): error CS0103: The name 'console' does not exist in the current context
```

"O nome `console` não existe aqui." Para o C#, `Console` e `console` são tão diferentes quanto Rute e Ruth.

Agora esqueça as aspas do fim:

```csharp aspas.cs
Console.WriteLine("Olá!);
```

```bash
dotnet run aspas.cs
```

```text saída
aspas.cs(1,19): error CS1010: Newline in constant
```

*Newline in constant* quer dizer que o texto começou e a linha acabou antes de ele fechar.

| Engano | Como fica o certo |
| --- | --- |
| `Console.Writeline` | `Console.WriteLine`, com L maiúsculo |
| `'Olá, mundo!'` | `"Olá, mundo!"`: aspas simples servem para uma letra só |
| `“Olá”`, aspas curvas de site ou Word | `"Olá"`, aspas retas do teclado |
| Falta o `;` | Ponha no fim da ordem |

## Um arquivo ou um projeto?

Até o .NET 9, era obrigatório criar um projeto, com pasta e arquivo de configuração. O arquivo único chegou no .NET 10 e serve muito bem para estudar e para programas pequenos. Quando o programa crescer, existe o [projeto](/conceitos/projeto-solucao-e-o-arquivo-csproj-em-csharp), e um comando converte um no outro.

> [!nao] Onde está o resto?
>
> Em cursos mais antigos, o olá, mundo tem umas dez linhas, com `class Program` e `static void Main`. Aquilo continua valendo. O compilador só passou a escrever essa parte por você, como mostra [instruções de nível superior](/conceitos/instrucoes-de-nivel-superior-e-o-metodo-main-em-csharp).

> [!atencao] Um arquivo único dentro da pasta de um projeto
>
> Se na pasta houver um `.csproj`, o comando `dotnet run ola.cs` roda **o projeto** e trata `ola.cs` como um dado qualquer. Guarde os arquivos de estudo em uma pasta separada, ou use `dotnet run --file ola.cs`.
