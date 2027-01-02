> [!definicao]
>
> O princípio de **Liskov** diz: onde cabe o tipo **base**, deve caber qualquer **derivado**, sem surpresa. A interface faz uma **promessa**. Toda classe que a implementa precisa cumpri-la **inteira**, e não só ter os métodos com o nome certo.

> [!analogia] O motorista substituto
>
> O motorista do ônibus adoeceu, e mandaram um substituto. Ele tem carteira e uniforme. Só que **não para nos pontos** com chuva e exige **dinheiro trocado**. No papel, é um motorista. Para quem está esperando, não. Substituto de verdade é aquele que o passageiro **nem percebe**.

```animacao
motorista-substituto-cs
```

## Uma promessa quebrada

```csharp trecho
public interface IArmario
{
    void Guardar(string codigo, Peca peca);
    Peca? Buscar(string codigo);      // null quando não há
}

public class ArmarioSoLeitura : IArmario
{
    public void Guardar(string codigo, Peca peca) => throw new NotSupportedException();   // surpresa!
    public Peca? Buscar(string codigo) => …;
}
```

Compila. Mas quem recebe um `IArmario` e guarda uma peça cai em uma exceção que **nada** no tipo avisava.

Logo vem o remendo: `if (armario is not ArmarioSoLeitura)`. Esse `if` é a prova de que um não substitui o outro.

## As três formas de quebrar

| Quebra | Exemplo |
| --- | --- |
| **Exigir mais** do que o combinado | A base aceita qualquer código; o derivado só aceita com oito letras |
| **Entregar menos** | A promessa era `null` se não há; o derivado lança exceção |
| **Mudar o efeito** | `Guardar` deveria substituir; o derivado acumula duas peças |

O compilador só confere os **tipos**. As três passam por ele.

## Um teste para todos

O jeito prático de garantir é escrever a promessa como teste, e rodar o **mesmo** em todas as versões:

```csharp Armarios.cs
public interface IArmario { void Guardar(string codigo, string peca); string? Buscar(string codigo); }

public class ArmarioNaMemoria : IArmario
{
    readonly Dictionary<string, string> gavetas = [];
    public void Guardar(string codigo, string peca) => gavetas[codigo] = peca;
    public string? Buscar(string codigo) => gavetas.GetValueOrDefault(codigo);
}

public class ArmarioEmArquivo : IArmario
{
    readonly string pasta = Directory.CreateTempSubdirectory("armario").FullName;
    public void Guardar(string codigo, string peca) => File.AppendAllText(Path.Combine(pasta, codigo), peca);
    public string? Buscar(string codigo) => File.ReadAllText(Path.Combine(pasta, codigo));
}
```

```csharp ArmariosTestes.cs
public abstract class PromessaDoArmario
{
    protected abstract IArmario Criar();

    [Fact] public void Devolve_o_que_guardou() { var a = Criar(); a.Guardar("7", "camisa"); Assert.Equal("camisa", a.Buscar("7")); }
    [Fact] public void Nulo_quando_nao_ha() => Assert.Null(Criar().Buscar("999"));
    [Fact] public void Guardar_de_novo_substitui()
    {
        var a = Criar();
        a.Guardar("7", "camisa"); a.Guardar("7", "vestido");
        Assert.Equal("vestido", a.Buscar("7"));
    }
}

public class NaMemoria : PromessaDoArmario { protected override IArmario Criar() => new ArmarioNaMemoria(); }
public class EmArquivo : PromessaDoArmario { protected override IArmario Criar() => new ArmarioEmArquivo(); }
```

O resultado:

```text saída
passed NaMemoria.Devolve_o_que_guardou
passed NaMemoria.Nulo_quando_nao_ha
passed NaMemoria.Guardar_de_novo_substitui
failed EmArquivo.Guardar_de_novo_substitui
  Assert.Equal() Failure: Strings differ
             ↓ (pos 0)
  Expected: "vestido"
  Actual:   "camisavestido"
             ↑ (pos 0)
    at PromessaDoArmario.Guardar_de_novo_substitui() in ArmariosTestes.cs:11
failed EmArquivo.Nulo_quando_nao_ha
  Xunit.MicrosoftTestingPlatform.XunitException: System.IO.FileNotFoundException : Could not find file '/tmp/armarioYgOAN7/999'.
    at Interop.ThrowExceptionForIoErrno(ErrorInfo errorInfo, String path, Boolean isDirError)
    at Microsoft.Win32.SafeHandles.SafeFileHandle.Open(String path, OpenFlags flags, Int32 mode, Boolean failForSymlink, Boolean& wasSymlink, Func`4 createOpenException)
    at Microsoft.Win32.SafeHandles.SafeFileHandle.Open(String fullPath, FileMode mode, FileAccess access, FileShare share, FileOptions options, Int64 preallocationSize, UnixFileMode openPermissions, Int64& fileLength, UnixFileMode& filePermissions, Boolean failForSymlink, Boolean& wasSymlink, Func`4 createOpenException)
    at System.IO.Strategies.OSFileStreamStrategy..ctor(String path, FileMode mode, FileAccess access, FileShare share, FileOptions options, Int64 preallocationSize, Nullable`1 unixCreateMode)
    at System.IO.StreamReader.ValidateArgsAndOpenPath(String path, Int32 bufferSize)
    at System.IO.File.ReadAllText(String path, Encoding encoding)
    at ArmarioEmArquivo.Buscar(String codigo) in Armarios.cs:14
    at PromessaDoArmario.Nulo_quando_nao_ha() in ArmariosTestes.cs:6
passed EmArquivo.Devolve_o_que_guardou
Test run summary: Failed!
  total: 6
  failed: 2
  succeeded: 4
```

O armário em arquivo quebrou **duas** promessas. Ele funcionaria na demonstração e falharia no dia em que alguém buscasse um código que não existe.

O conserto: `File.WriteAllText` no lugar de `Append`, e um `File.Exists` antes de ler.

## A saída para o "só leitura"

Se metade dos implementadores não consegue cumprir, a promessa está **grande demais**. Parta em duas: `ILerArmario` e `IGuardarNoArmario`. É o assunto do [próximo artigo](/conceitos/segregacao-de-interfaces-em-csharp).

## O caso famoso do próprio .NET

Um array implementa `IList<T>`, que tem `Add`. E `((IList<int>)new int[3]).Add(1)` lança `NotSupportedException`. É uma herança dos primeiros anos da linguagem. Por isso, hoje, um método que só lê deve pedir `IReadOnlyList<T>`.

> [!nao] Herdar para aproveitar código
>
> "O `PedidoExpresso` é quase um `Pedido`, só não pode cancelar." Se não pode cancelar, ele **não é** um `Pedido`. Para reaproveitar, guarde o outro objeto em um campo.

> [!atencao] `sealed` por padrão
>
> Marcar as classes como `sealed` evita heranças que ninguém planejou. Abra quando houver uma promessa pensada para quem herda.
