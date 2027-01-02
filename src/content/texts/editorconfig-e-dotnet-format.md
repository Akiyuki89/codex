> [!definicao]
>
> **.editorconfig** é um arquivo de texto, na raiz do projeto, com as regras de estilo: quantos espaços, onde vai a chave, como se escreve um nome. Os editores o leem sozinhos. **dotnet format** é o comando que aplica as regras no código todo.

> [!analogia] O uniforme do time
>
> No time do bairro, cada um vinha com uma camisa, e em toda partida alguém passava a bola para o adversário. Combinaram um **uniforme**. Ninguém acha que o azul faz jogar melhor. A graça é **não pensar** mais nisso: bateu o olho, é dos nossos. A discussão sobre a cor durou uma reunião, e não a temporada inteira. E quem chega novo recebe a camisa pronta, sem palestra.

```animacao
uniforme-do-time-cs
```

## Um arquivo desarrumado

```csharp Program.cs
using System.Text;
using System;
namespace Lavanderia
{
  public class Caixa{
    private decimal saldo=0m;
      public void Receber( decimal valor ){ saldo+=valor; }
    public decimal Saldo{ get{ return saldo; } }
  }
}
```

O compilador aceita sem reclamar. Quem lê, sofre.

## As regras

```text .editorconfig
root = true

[*]
indent_style = space
insert_final_newline = true

[*.cs]
indent_size = 4
csharp_style_namespace_declarations = file_scoped:warning
dotnet_style_require_accessibility_modifiers = always:warning
dotnet_diagnostic.IDE0005.severity = warning

[*.{json,csproj,props}]
indent_size = 2
```

Cada trecho entre colchetes diz a **quais arquivos** se aplica. Há três famílias de linha:

| Linha | Quem entende |
| --- | --- |
| `indent_size`, `insert_final_newline` | Qualquer editor, de qualquer linguagem |
| `csharp_style_...`, `dotnet_style_...` | O .NET: como escrever |
| `dotnet_diagnostic.CÓDIGO.severity` | O .NET: a gravidade de uma regra |

`root = true` avisa que não é preciso procurar outro arquivo nas pastas de cima.

Depois dos dois-pontos vem a **gravidade**: `silent`, `suggestion`, `warning` ou `error`. Comece em `suggestion` e aperte aos poucos.

## Arrumar

```bash
dotnet format
cat Program.cs
```

```csharp resposta
namespace Lavanderia;

public class Caixa
{
    private decimal saldo = 0m;
    public void Receber(decimal valor) { saldo += valor; }
    public decimal Saldo { get { return saldo; } }
}
```

Espaços, chaves, recuo, os dois `using` sem uso, o `namespace` na forma curta. A lógica não mudou uma vírgula.

`dotnet format` tem três partes, que também se chamam em separado:

- `dotnet format whitespace`: só espaços e quebras de linha.
- `dotnet format style`: regras de estilo, com código `IDE`.
- `dotnet format analyzers`: consertos de [analisadores](/conceitos/analisadores-roslyn-no-dotnet).

## Conferir sem mexer

No servidor, a ferramenta não deve alterar nada. Ela só diz se alguém esqueceu:

```bash
dotnet format --verify-no-changes
```

```text saída
Program.cs(5,3): error WHITESPACE: Corrigir a formatação de espaço em branco. Inserir "\s\s". 
Program.cs(5,21): error WHITESPACE: Corrigir a formatação de espaço em branco. Inserir "\n\s\s\s\s". 
Program.cs(6,5): error WHITESPACE: Corrigir a formatação de espaço em branco. Inserir "\s\s\s\s". 
```

Com algo fora do lugar, o comando termina com erro, e a [integração contínua](/conceitos/integracao-e-entrega-continuas-com-github-actions-no-dotnet) barra. O idioma da mensagem segue o da máquina.

## Combinar com a equipe

**Adotar sem dor**

```fluxo
Gere o padrão | dotnet new editorconfig
Corte | Deixe só as regras que a equipe discutiu
Formate tudo | Em um commit só com isso, sem outra mudança
Avise o Git | Ponha o commit em .git-blame-ignore-revs
Proteja | verify-no-changes no servidor
```

O commit separado importa. Misturar "arrumei os espaços" com "corrigi o preço" faz a correção sumir entre mil linhas mudadas.

```ramos
Esta regra entra no arquivo?
A ferramenta arruma sozinha -> Sim
Gera aviso que ninguém sabe consertar -> Não
Metade da equipe detesta -> Escolham um lado, uma vez, e sigam
É sobre nomes ruins ou método comprido -> Isso é conversa de revisão
```

## Nomes também

Dá para cobrar convenções, como o sublinhado nos campos privados. São três blocos: o que procurar, como deve ser e a regra que junta os dois:

```text
dotnet_naming_symbols.campos.applicable_kinds = field
dotnet_naming_symbols.campos.applicable_accessibilities = private
dotnet_naming_style.sublinhado.capitalization = camel_case
dotnet_naming_style.sublinhado.required_prefix = _
dotnet_naming_rule.campos_privados.symbols = campos
dotnet_naming_rule.campos_privados.style = sublinhado
dotnet_naming_rule.campos_privados.severity = suggestion
```

O costume do C# está em [comentários e convenções de nome](/conceitos/comentarios-e-convencoes-de-nome-em-csharp).

> [!nao] Formatar ao salvar
>
> No VS Code, `"editor.formatOnSave": true` aplica o arquivo a cada vez que você salva. No Visual Studio e no Rider há opção parecida. Assim o `dotnet format` do servidor nunca encontra nada.

> [!atencao] O estilo não aparece no build
>
> Por padrão, as regras `IDE` avisam no editor, e o `dotnet build` **não** as mostra. Para que a compilação também cobre, ponha `<EnforceCodeStyleInBuild>true</EnforceCodeStyleInBuild>` no [Directory.Build.props](/conceitos/directory-build-props-e-configuracao-comum-no-dotnet).
