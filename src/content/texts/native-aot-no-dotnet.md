> [!definicao]
>
> **Native AOT** (*ahead of time*, antes da hora) traduz o seu programa inteiro para ordens do processador **na publicação**. O resultado é um executável só, que não leva o [JIT](/conceitos/jit-em-camadas-e-pgo-dinamico-no-dotnet) nem precisa do .NET instalado na outra máquina.

> [!analogia] A marmita congelada
>
> Cozinhar na hora permite ajustar o sal, trocar o acompanhamento, atender um pedido estranho. Só que leva tempo e exige **cozinha**. A **marmita congelada** foi decidida no domingo: abre, esquenta, come, em qualquer lugar com um micro-ondas. Em troca, o que não entrou no pote no domingo **não existe** na quarta. Não adianta pedir um molho que ninguém pôs.

```animacao
marmita-congelada-cs
```

## Publicar

```csharp marmita.cs
Console.WriteLine($"{args.Length} itens na marmita");
```

Arquivos únicos já vêm preparados para Native AOT. O `publish` faz o resto:

```bash
dotnet publish marmita.cs -o pronta
./pronta/marmita arroz feijão
```

```text saída
2 itens na marmita
```

Repare que o segundo comando **não** tem `dotnet`. É um programa como qualquer outro do sistema. Em um projeto com `.csproj`, liga-se com uma linha:

```xml
<PropertyGroup>
  <PublishAot>true</PublishAot>
</PropertyGroup>
```

A etapa final usa o montador do sistema, e ele precisa estar instalado. No Ubuntu, a documentação pede `clang` e `zlib1g-dev`; no Windows, o grupo de C++ do Visual Studio. Sem isso, a publicação para com um erro que diz o que falta.

## O que se ganha

```bash
du -h --apparent-size pronta/marmita
```

```text saída
1,3M	pronta/marmita
```

Pouco mais de um megabyte, com tudo dentro. Um programa comum é menor, e depende de um .NET de dezenas de megabytes já instalado.

O tempo de abrir é o maior ganho. Na máquina destes testes, um "ok" na tela levou cerca de **4 ms** com Native AOT e **26 ms** do jeito comum. Para uma API ligada o mês inteiro, 22 ms não mudam nada. Para uma ferramenta chamada a cada instante, ou uma função na nuvem que liga sob demanda, mudam.

| | JIT (o comum) | Native AOT |
| --- | --- | --- |
| Abrir | Mais lento | Muito rápido |
| Depois de quente | O JIT aprende com o uso | Fica como foi publicado |
| Memória | Maior | Menor |
| Precisa do .NET | Sim, ou leva junto | Não |
| Um arquivo serve a | Vários sistemas | Um sistema e um processador |
| Publicar | Rápido | Demora mais |
| Bibliotecas | Todas | As que foram adaptadas |

## O que não cabe no pote

Para ficar pequeno, o publicador **joga fora** tudo o que ninguém usa. Ele segue o código e descobre o que é chamado. O que só é descoberto com o programa rodando, por [reflexão](/conceitos/reflexao-em-csharp), ele não enxerga. O caso mais comum é o JSON:

```csharp recibo.cs
using System.Text.Json;

Console.WriteLine(JsonSerializer.Serialize(new Pedido(1, "Célia")));

record Pedido(int Numero, string Cliente);
```

```bash
dotnet publish recibo.cs -o pronta
./pronta/recibo
```

```text saída
warning IL2026
warning IL3050
Unhandled exception. System.InvalidOperationException: Reflection-based serialization has been disabled for th
```

Foram dois avisos ao publicar, e um erro ao rodar. Os códigos que começam com `IL` são os recados do publicador:

| Código | Quer dizer |
| --- | --- |
| `IL2026` | Isto pode precisar de algo que vou jogar fora |
| `IL3050` | Isto pode precisar gerar código com o programa rodando, e não há JIT |

A cura é ter o molho no pote: um [gerador de código](/conceitos/geradores-de-codigo-fonte-no-dotnet) que escreve a conversão **antes** de compilar.

```csharp certo.cs
using System.Text.Json;
using System.Text.Json.Serialization;

Console.WriteLine(JsonSerializer.Serialize(new Pedido(1, "Célia"), Contexto.Default.Pedido));

record Pedido(int Numero, string Cliente);

[JsonSerializable(typeof(Pedido))]
partial class Contexto : JsonSerializerContext;
```

```bash
dotnet publish certo.cs -o pronta
./pronta/certo
```

```text saída
0
{"Numero":1,"Cliente":"C\u00E9lia"}
```

O `0` é a quantidade de avisos. O `\u00E9` é o "é", escrito do jeito padrão do [System.Text.Json](/conceitos/json-com-system-text-json-em-csharp).

## Quem já se adaptou

- Minimal APIs, com o modelo `dotnet new webapiaot`. Veja [Native AOT em uma API](/conceitos/native-aot-em-uma-api-no-dotnet).
- JSON, regex e logs, pelos geradores.
- Controllers do MVC, no .NET 10, **não** funcionam com Native AOT.
- Bibliotecas de terceiros: procure por "AOT" ou "trimming" na página de cada uma.

```ramos
Publico com Native AOT?
Ferramenta de linha de comando -> Ótimo candidato
Função na nuvem que liga e desliga -> Vale testar
API pequena, com minimal APIs e JSON gerado -> Possível
API com controllers e muitas bibliotecas -> Fique com o JIT
Apareceram avisos IL que não sei resolver -> Não publique assim
```

> [!nao] Compilar para outro sistema
>
> O Native AOT não monta um executável de Windows estando no Linux. Publique em uma máquina do mesmo sistema, ou no serviço de integração contínua. Entre processadores do mesmo sistema, há casos em que dá.

> [!atencao] "Só um aviso"
>
> O programa compila e abre com avisos `IL`. A parte que falta só explode quando alguém passa por ela, talvez na tela que você não testou. Trate-os como erros, com `<TreatWarningsAsErrors>true</TreatWarningsAsErrors>`, e teste **o executável publicado**, e não o `dotnet run`.
