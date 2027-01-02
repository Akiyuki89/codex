> [!definicao]
>
> Um **filtro de exceção** é uma condição no `catch`, com a palavra **when**: "só pego este erro **se**...". Se a condição for falsa, é como se aquele `catch` não existisse, e o erro segue adiante.

> [!analogia] A triagem do hospital
>
> O paciente chega, e a **enfermeira da triagem** olha. Osso quebrado vai para a ortopedia. Mas a ortopedia só recebe **se** for osso **e** se houver raio-X funcionando. Senão, o paciente nem entra na sala: segue direto para o hospital maior, com a ficha limpa. Muito pior seria a ortopedia recebê-lo, tirar a roupa dele, descobrir que não sabe tratar e devolver na porta, sem a ficha.

```animacao
triagem-do-hospital-cs
```

## when

```csharp triagem.cs
foreach (int codigo in new[] { 503, 404, 500 })
{
    try
    {
        Chamar(codigo);
    }
    catch (ServicoException e) when (e.Codigo == 503)
    {
        Console.WriteLine("ocupado: tento de novo daqui a pouco");
    }
    catch (ServicoException e) when (e.Codigo is >= 400 and < 500)
    {
        Console.WriteLine($"o pedido está errado: {e.Codigo}");
    }
    catch (ServicoException e)
    {
        Console.WriteLine($"defeito do outro lado: {e.Codigo}");
    }
}

static void Chamar(int codigo) => throw new ServicoException(codigo);

class ServicoException(int codigo) : Exception($"código {codigo}")
{
    public int Codigo { get; } = codigo;
}
```

```bash
dotnet run triagem.cs
```

```text saída
ocupado: tento de novo daqui a pouco
o pedido está errado: 404
defeito do outro lado: 500
```

O **tipo** é o mesmo nos três, e o tratamento muda conforme um dado. Sem `when`, haveria um `catch` só, com `if` dentro e um `throw;` no fim para o que não interessa.

## Tentar de novo, com limite

Um uso comum é repetir uma operação que costuma falhar por um instante:

```csharp repetir.cs
int chamadas = 0;

for (int tentativa = 1; ; tentativa++)
{
    try
    {
        Enviar();
        Console.WriteLine($"enviado na tentativa {tentativa}");
        break;
    }
    catch (TimeoutException) when (tentativa < 3)
    {
        Console.WriteLine($"tentativa {tentativa} falhou");
        Thread.Sleep(50 * tentativa);
    }
}

void Enviar()
{
    chamadas++;
    if (chamadas < 3) throw new TimeoutException();
}
```

```bash
dotnet run repetir.cs
```

```text saída
tentativa 1 falhou
tentativa 2 falhou
enviado na tentativa 3
```

Na terceira falha o filtro diria não, e o erro subiria. Sem isso, seriam tentativas eternas. Em sistemas de verdade, há biblioteca pronta para isso, em [resiliência](/conceitos/resiliencia-timeout-retry-e-circuit-breaker-no-dotnet).

## As regras que valem ouro

**1. Pegue o que sabe tratar.** `catch (Exception)` no meio do código pega também os defeitos do próprio programa, como um `NullReferenceException`, e os disfarça de "erro ao enviar".

**2. Trate uma vez.** Registrar em cada andar e repassar faz o mesmo erro aparecer cinco vezes no log. Quem registra é quem **não** vai repassar.

**3. Registre o objeto inteiro.** Veja a diferença:

```csharp registrar.cs
try { Gravar(); }
catch (Exception e)
{
    Console.WriteLine($"só a mensagem: {e.Message}");
    Console.WriteLine($"linhas do erro completo: {e.ToString().Split('\n').Length}");
    Console.WriteLine($"conta a causa? {e.ToString().Contains("disco cheio")}");
}

static void Gravar()
{
    try { throw new IOException("disco cheio"); }
    catch (IOException e) { throw new InvalidOperationException("não gravei o pedido", e); }
}
```

```bash
dotnet run registrar.cs
```

```text saída
só a mensagem: não gravei o pedido
linhas do erro completo: 6
conta a causa? True
```

`e.ToString()` traz o tipo, a mensagem, o caminho e a causa. Com o [ILogger](/conceitos/logs-com-ilogger-no-aspnet), passe a exceção como primeiro parâmetro: `logger.LogError(e, "Falha no pedido {Id}", id)`.

**4. Deixe tudo como estava.** Confira antes, mude depois. Se precisa mudar duas coisas, faça a que pode falhar primeiro.

**5. Não mostre o erro cru ao cliente.** O caminho dos arquivos e o nome das tabelas ajudam quem quer atacar. Para fora vai uma frase e um número de protocolo. Para dentro, o erro completo.

## Os que não adianta pegar

| Exceção | O que fazer |
| --- | --- |
| `NullReferenceException`, `IndexOutOfRangeException` | É defeito no código. Conserte |
| `StackOverflowException` | Não dá para pegar. O processo encerra |
| `OutOfMemoryException` | Dificilmente há o que fazer na hora |
| `OperationCanceledException` | Não é erro: alguém [pediu para parar](/conceitos/cancelar-com-cancellationtoken-no-dotnet) |

## Vários erros juntos

Quando várias tarefas rodam ao mesmo tempo, mais de uma pode falhar. Elas chegam dentro de uma `AggregateException`, com a lista em `InnerExceptions`. O artigo de [erros em código assíncrono](/conceitos/erros-em-codigo-assincrono-em-csharp) mostra como ler todas.

```ramos
Estou com um erro na mão. E agora?
Posso resolver e seguir -> catch do tipo certo
Posso resolver só em certas condições -> catch com when
Quero explicar melhor -> Embrulhe, com a causa dentro
Não sei o que fazer -> Nada. Deixe subir até a borda
```

> [!nao] O filtro olha antes de desmontar
>
> Quando um `catch` com `when` recusa, o .NET ainda não desfez os métodos do caminho. Por isso o depurador mostra o estado exato do momento da falha, o que não acontece quando se pega e se relança.

> [!atencao] catch (Exception) que continua o laço
>
> Em uma rotina que processa mil pedidos, é certo não parar tudo por causa de um. Mas conte os que falharam e **avise no fim**. Já houve rotina que passou meses "terminando com sucesso" depois de falhar nos mil.
