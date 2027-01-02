> [!definicao]
>
> **C#** (fala-se "ci charp") é uma linguagem de programação: um jeito de escrever ordens para o computador. Ela foi criada pela Microsoft em 2000, hoje é de código aberto e roda sobre uma plataforma chamada **.NET**.

> [!analogia] A Lavanderia da Rute
>
> Rute abriu uma lavanderia. Na frente há um **balcão bonito**, onde o cliente entrega as roupas. Atrás da parede ficam os cestos, as máquinas e o caderno de pedidos. Ninguém vê essa parte, mas é lá que o trabalho acontece. Um site também tem balcão e fundos. O C# costuma trabalhar **nos fundos**, no que se chama de *back-end*.

```animacao
balcao-e-fundos-da-lavanderia-cs
```

## Uma olhada no código

Este programa soma o valor de um pedido. Não se preocupe em entender tudo ainda:

```csharp pedido.cs
var cliente = "Dona Célia";
int camisas = 4;
decimal precoPorCamisa = 9.50m;

decimal total = camisas * precoPorCamisa;

Console.WriteLine($"{cliente} deixou {camisas} camisas.");
Console.WriteLine($"Total: R$ {total}");
```

```bash
dotnet run pedido.cs
```

```text saída
Dona Célia deixou 4 camisas.
Total: R$ 38,00
```

Dá para adivinhar quase tudo lendo em voz alta: há um cliente, uma quantidade, um preço, uma conta e duas frases na tela.

## Onde ele trabalha

| Lugar | O que se faz com C# |
| --- | --- |
| Back-end | APIs, sistemas de banco, lojas, hospitais, governo |
| Jogos | A Unity usa C# para as regras do jogo |
| Programas de Windows | Caixa de loja, sistemas internos |
| Celular e computador | Aplicativos com .NET MAUI |
| Nuvem | Funções que acordam quando chega um aviso |

Esta trilha segue pela primeira linha da tabela: o **back-end**, com o ASP.NET Core.

## O que ele tem de bom para servidores

**Ele confere antes.** Cada dado tem um tipo: texto é texto, número é número. Trocar um pelo outro aparece na hora de montar o programa, antes de o cliente chegar:

```csharp troca.cs
int camisas = "quatro";
```

```bash
dotnet run troca.cs
```

```text saída
troca.cs(1,15): error CS0029: Cannot implicitly convert type 'string' to 'int'
```

O recado diz: não dá para transformar um texto (`string`) em um número inteiro (`int`).

**Ele limpa a própria bagunça.** Um ajudante chamado coletor de lixo recolhe a memória que o programa largou.

**Ele espera sem travar.** Enquanto uma máquina lava, a Rute atende outra pessoa. O C# tem palavras próprias para isso, e você vai conhecê-las em [async, await e Task](/conceitos/async-await-e-task-no-dotnet).

## C#, Java, JavaScript: qual a diferença?

| | C# | Java | JavaScript |
| --- | --- | --- | --- |
| Roda sobre | .NET | JVM | Navegador e Node.js |
| Tipos | Conferidos antes de rodar | Conferidos antes de rodar | Conferidos só ao rodar |
| Forte em | Empresas, APIs, jogos na Unity | Empresas, APIs, Android | Páginas, APIs |

C# e Java são parecidos como primos. Quem sabe um aprende o outro depressa.

> [!nao] C# não é C nem C++
>
> Os três têm nomes parecidos e chaves `{ }` em comum, e as semelhanças acabam por aí. Em C e C++ quem cuida da memória é você. Em C#, o .NET cuida.

> [!atencao] Só funciona no Windows?
>
> Já foi assim. Desde 2016 o .NET roda em Linux, macOS e Windows, e a maioria dos servidores com C# de hoje está em Linux. Se um texto na internet disser o contrário, olhe a data dele.
