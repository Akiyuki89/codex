> [!definicao]
>
> O compilador e os [analisadores](/conceitos/analisadores-roslyn-no-dotnet) dão **avisos**: "compila, mas desconfio disto". Tratar **avisos como erros** é combinar que nada entra no projeto com uma desconfiança em aberto.

> [!analogia] O alarme que apita
>
> O detector de fumaça começou a dar **um bipe** por minuto: bateria fraca. No primeiro dia, incomoda. No terceiro, ninguém ouve. Na semana seguinte, quando há fumaça de verdade, também não. O problema não foi o alarme. Foi **conviver** com um bipe. Na casa do vizinho, a regra é outra: apitou, para-se tudo e troca-se a pilha. Lá, silêncio quer dizer que está tudo bem.

```animacao
alarme-que-apita-cs
```

## Cento e doze avisos

Um projeto com muitos avisos tem um problema: o **novo**, que aponta um defeito real, aparece no meio dos outros. Este programa tem um:

```csharp Balcao/Program.cs
Cliente? achado = Buscar("Beto");
Console.WriteLine(achado.Nome);

static Cliente? Buscar(string nome) => nome == "Célia" ? new Cliente("Célia") : null;

record Cliente(string Nome);
```

```bash
dotnet run --project Balcao
```

```text saída
Program.cs(2,19): warning CS8602: Dereference of a possibly null reference. 
Unhandled exception. System.NullReferenceException: Object reference not set to an instance of an object.
```

O compilador **avisou** na primeira linha. O programa compilou assim mesmo, rodou e caiu, exatamente naquele ponto.

## Virar erro

```bash
dotnet build Balcao -p:TreatWarningsAsErrors=true
```

```text saída
Program.cs(2,19): error CS8602: Dereference of a possibly null reference. 
```

A mesma frase, com `error` no lugar de `warning`. Agora não há programa para cair. Para valer sempre, a linha vai no [Directory.Build.props](/conceitos/directory-build-props-e-configuracao-comum-no-dotnet):

```xml
<PropertyGroup>
  <TreatWarningsAsErrors>true</TreatWarningsAsErrors>
  <AnalysisLevel>latest-recommended</AnalysisLevel>
</PropertyGroup>
```

Algumas equipes deixam como aviso na máquina de cada um e como erro só no servidor. Assim dá para experimentar sem ser barrado a cada linha, e nada passa:

```xml
<TreatWarningsAsErrors Condition="'$(CI)' == 'true'">true</TreatWarningsAsErrors>
```

## Quantas regras ligar

O SDK traz centenas de regras, com códigos `CA`, e poucas vêm ligadas. `AnalysisLevel` escolhe o conjunto:

| Valor | O que liga |
| --- | --- |
| `latest` | O padrão: só o mais importante |
| `latest-recommended` | Um conjunto razoável para projetos sérios |
| `latest-all` | Tudo. Barulhento |
| `10.0-recommended` | O conjunto do .NET 10, congelado |

A última forma evita surpresas: com `latest`, um SDK novo traz regras novas, e a compilação pode parar no dia da atualização.

Veja a diferença em uma linha que parece inocente:

```csharp preco.cs
#:property AnalysisLevel=latest-recommended

string texto = "9.50";
decimal preco = decimal.Parse(texto);
Console.WriteLine(preco);
```

```bash
dotnet run preco.cs
```

```text saída
preco.cs(4,17): warning CA1305: The behavior of 'decimal.Parse(string)' could vary based on the current user's locale settings. Replace this call in '<top-level-statements-entry-point>' with a call to 'decimal.Parse(string, IFormatProvider)'.
950
```

O aviso fala de **idioma**, e o resultado mostra por quê. Em uma máquina em português, o ponto separa milhares, e R$ 9,50 virou R$ 950. Sem a regra, ninguém saberia até a primeira conta.

## Ajustar regra por regra

No [.editorconfig](/conceitos/editorconfig-e-dotnet-format), cada código recebe a sua gravidade:

```text
[*.cs]
dotnet_diagnostic.CA1305.severity = error
dotnet_diagnostic.CA1852.severity = none

[tests/**.cs]
dotnet_diagnostic.CA1707.severity = none
```

Nos testes, costuma-se usar sublinhado nos nomes, e a regra que reclama disso pode dormir ali.

## Calar um caso, no lugar exato

Quando o aviso está errado **naquele ponto**, cale ali, e explique:

```csharp
#pragma warning disable CA1031 // o laço não pode parar por causa de um pedido
catch (Exception e) { registro.Falhou(pedido, e); }
#pragma warning restore CA1031
```

| Jeito | Alcance | Comentário |
| --- | --- | --- |
| `#pragma warning disable` | Algumas linhas | O preferido |
| `[SuppressMessage(...)]` | Um método ou classe | Tem campo para a justificativa |
| `severity = none` no .editorconfig | Uma pasta ou o projeto | Para regra que a equipe rejeitou |
| `<NoWarn>` no csproj | O projeto todo | Esconde também os casos futuros |

Para um aviso de valor nulo, o `!` cala sem consertar. Prefira tratar o `null`, como em [null seguro](/conceitos/null-seguro-em-csharp).

## Um projeto que já tem cento e doze

**Limpar aos poucos**

```fluxo
Congele | Liste os códigos atuais em WarningsNotAsErrors
Ligue a regra | TreatWarningsAsErrors em true. Nada de novo entra
Escolha um código | Conserte todos daquele tipo
Tire da lista | E passe para o próximo
```

Assim a compilação nunca para, e a pilha só diminui.

```ramos
Isto deve ser erro?
Aponta defeito real: null, await esquecido, idioma -> Sim
Falha de segurança em pacote -> As graves, sim
Estilo que a ferramenta arruma -> Deixe o dotnet format cuidar
Algo que sai de uso em uma versão futura -> Aviso, com data para resolver
```

> [!nao] Outras coleções
>
> Há pacotes de regras de terceiros, como SonarAnalyzer.CSharp, Meziantou.Analyzer e StyleCop.Analyzers. Instale como qualquer pacote. Um de cada vez, olhando o que aponta: três coleções juntas repetem o mesmo aviso três vezes.

> [!atencao] NoWarn para a compilação passar
>
> Na véspera da entrega, alguém junta quinze códigos em `<NoWarn>` e resolve. Os avisos continuam verdadeiros, e agora ninguém os vê. Se é para adiar, use `WarningsNotAsErrors`: a compilação passa, e o aviso **continua aparecendo**.
