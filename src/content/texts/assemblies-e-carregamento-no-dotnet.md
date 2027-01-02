> [!definicao]
>
> Um **assembly** é o pacote que o compilador de C# produz: um arquivo `.dll` com o código em [IL](/conceitos/como-o-dotnet-funciona-il-clr-e-jit) e uma **etiqueta** dizendo o que há dentro. Um programa .NET é uma porção deles trabalhando juntos.

> [!analogia] As caixas no carro do encanador
>
> O carro do encanador tem várias **caixas de ferramentas**, cada uma com uma etiqueta: nome, versão e "precisa da caixa de roscas". Ele não entra na sua casa carregando todas. Toca a campainha com as mãos vazias e volta ao carro **na hora em que precisa** de uma. Se a caixa não está no carro, o serviço para ali mesmo, no meio, e não na porta. E um dia o cliente traz uma caixa que ele nunca viu, e ele aprende a usar lendo a etiqueta.

```animacao
carro-do-encanador-cs
```

## Ler a etiqueta

```csharp etiqueta.cs
#:property PublishAot=false
using System.Reflection;

AssemblyName meu = Assembly.GetExecutingAssembly().GetName();
Console.WriteLine($"{meu.Name}, versão {meu.Version}");

AssemblyName doInt = typeof(int).Assembly.GetName();
Console.WriteLine($"int mora em {doInt.Name}, versão {doInt.Version}");

foreach (AssemblyName r in Assembly.GetExecutingAssembly().GetReferencedAssemblies())
    Console.WriteLine($"  precisa de {r.Name}");
```

```bash
dotnet run etiqueta.cs
```

```text saída
etiqueta, versão 1.0.0.0
int mora em System.Private.CoreLib, versão 10.0.0.0
  precisa de System.Runtime
  precisa de System.Console
```

A primeira linha desliga o preparo para [Native AOT](/conceitos/native-aot-no-dotnet), em que não há assemblies separados para examinar.

`System.Private.CoreLib` é o miolo do .NET: `int`, `string`, `List` e companhia moram nele.

## Só na hora do uso

O .NET avisa a cada pacote que carrega. Veja quando o de XML entra:

```csharp carro.cs
#:property PublishAot=false

Console.WriteLine("toquei a campainha");

AppDomain.CurrentDomain.AssemblyLoad += (_, e) =>
{
    string nome = e.LoadedAssembly.GetName().Name!;
    if (nome.Contains("Xml")) Console.WriteLine($"  fui ao carro buscar {nome}");
};

Console.WriteLine("vou precisar do XML");
LerXml();
Console.WriteLine("de novo");
LerXml();

static void LerXml()
{
    var preco = System.Xml.Linq.XElement.Parse("<preco>9.50</preco>");
    Console.WriteLine($"  li {preco.Value}");
}
```

```bash
dotnet run carro.cs
```

```text saída
toquei a campainha
vou precisar do XML
  fui ao carro buscar System.Xml.XDocument
  fui ao carro buscar System.Private.Xml.Linq
  fui ao carro buscar System.Private.Xml
  li 9.50
de novo
  li 9.50
```

Nada de XML foi carregado até a primeira chamada de `LerXml`. Na segunda, as caixas já estavam na casa.

Isso explica duas coisas. O programa abre depressa mesmo com muitas bibliotecas. E um pacote que **falta** só dá erro quando alguém o usa, talvez horas depois de abrir.

## O que vai junto na pasta

```csharp ola.cs
Console.WriteLine("olá");
```

```bash
dotnet build ola.cs -o saida
ls saida
```

```text saída
ola
ola.deps.json
ola.dll
ola.pdb
ola.runtimeconfig.json
```

| Arquivo | Para quê |
| --- | --- |
| `ola.dll` | O assembly: o seu código |
| `ola` (ou `ola.exe`) | Um porteiro pequeno, que acha o .NET e abre a `.dll` |
| `ola.deps.json` | A lista de pacotes e onde estão |
| `ola.runtimeconfig.json` | Qual versão do .NET usar |
| `ola.pdb` | O mapa do código, para o [depurador](/conceitos/depurar-com-pontos-de-parada-em-csharp) e as linhas dos erros |

Copiar só a `.dll` para outra máquina costuma falhar por falta dos irmãos. Quem junta tudo certo é o [dotnet publish](/conceitos/publicar-dependente-do-runtime-autossuficiente-e-arquivo-no-dotnet).

## "Could not load file or assembly"

Este erro quer dizer que a caixa não estava no carro, ou estava na versão errada:

```ramos
Could not load file or assembly. E agora?
Copiei arquivos à mão -> Use a pasta inteira do dotnet publish
Funciona aqui e não no servidor -> Compare as versões do .NET nos dois
Apareceu depois de atualizar um pacote -> Dois pacotes pedem versões diferentes do mesmo. Veja com dotnet nuget why
É um plugin carregado na mão -> Falta uma dependência dele na pasta
```

## Uma caixa que ninguém conhecia

Um **plugin** é um assembly que o programa principal não conhece ao ser compilado. A Rute quer promoções em arquivos separados, que se trocam sem mexer no sistema. Primeiro, a promoção, compilada como biblioteca:

```csharp promocao.cs
#:property OutputType=Library

public class TercaMaluca
{
    public decimal Aplicar(decimal total) => total * 0.80m;
}
```

Depois, o sistema, que só sabe o caminho do arquivo:

```csharp sistema.cs
#:property PublishAot=false
using System.Reflection;
using System.Runtime.Loader;

AssemblyLoadContext contexto = new("promoções");
Assembly caixa = contexto.LoadFromAssemblyPath(Path.GetFullPath("plugins/promocao.dll"));

foreach (Type tipo in caixa.GetExportedTypes())
{
    object promocao = Activator.CreateInstance(tipo)!;
    object preco = tipo.GetMethod("Aplicar")!.Invoke(promocao, [50m])!;
    Console.WriteLine($"{tipo.Name}: R$ {preco:N2}");
}
```

```bash
dotnet build promocao.cs -o plugins
dotnet run sistema.cs
```

```text saída
TercaMaluca: R$ 40,00
```

O `AssemblyLoadContext` é uma sala separada, com a sua própria coleção de caixas. Dois plugins podem usar versões diferentes do mesmo pacote sem brigar, cada um na sua sala.

O sistema usou [reflexão](/conceitos/reflexao-em-csharp) para descobrir o tipo e chamar o método. Em um projeto de verdade, os dois lados conhecem uma [interface](/conceitos/interfaces-em-csharp) em comum, e a chamada fica normal.

> [!nao] Assembly e namespace não são a mesma coisa
>
> O *namespace* é um sobrenome no código, como `System.Xml`. O assembly é o arquivo. Um arquivo pode ter vários sobrenomes, e um sobrenome pode estar espalhado em vários arquivos.

> [!atencao] Carregar é executar
>
> Um plugin roda com **todas** as permissões do seu programa: lê arquivos, abre conexões, vê senhas na memória. O `AssemblyLoadContext` separa versões, e não protege de código mal-intencionado. Só carregue o que a sua equipe produziu ou conferiu.
