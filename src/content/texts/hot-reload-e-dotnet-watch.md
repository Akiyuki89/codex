> [!definicao]
>
> **dotnet watch** roda o seu programa e fica de olho nos arquivos. Quando você salva, ele tenta o **hot reload**: trocar só o método alterado, com o programa **rodando**. Se a mudança for grande demais, ele monta de novo e reinicia.

> [!analogia] Trocar a lâmpada
>
> Queimou a lâmpada da sala. Você troca **só ela**, com a geladeira ligada, a música tocando e o bolo no forno. Ninguém desliga a casa inteira por causa de uma lâmpada. Mas, se a ideia é **mudar a tomada de lugar**, aí não tem jeito: desliga-se a chave geral, e o relógio do micro-ondas volta a piscar 00:00. Saber qual é qual evita bater a cabeça.

```animacao
trocar-a-lampada-cs
```

## Vigiar

Um programa que não para, com a parte que vai mudar em outro arquivo:

```csharp Loja/Program.cs
Console.WriteLine("--- o programa começou ---");

while (true)
{
    Console.WriteLine(Placa.Texto());
    await Task.Delay(400);
}
```

```csharp Loja/Placa.cs
static class Placa
{
    public static string Texto() => "aberto";
}
```

```bash
cd Loja
dotnet watch
```

Com ele rodando, fizemos duas mudanças no `Placa.cs`, uma de cada vez. Primeiro, trocamos `"aberto"` por `"FECHADO"`. Depois, mudamos o texto para `"VOLTO JÁ"` e também a **forma** da classe, que passou a herdar de outra. Da tela, ficaram só as linhas que interessam:

```text saída
--- o programa começou ---
aberto
dotnet watch : C# and Razor changes applied in 551ms.
FECHADO
dotnet watch : Restart is needed to apply the changes.
FECHADO
dotnet watch : [Loja (net10.0)] Exited
--- o programa começou ---
VOLTO JÁ
```

Leia pelas linhas `o programa começou`. Há **duas**. Entre `aberto` e `FECHADO` não apareceu nenhuma: o programa não parou, só passou a dizer outra coisa. Na segunda mudança, a troca não coube (*Restart is needed*). Ele saiu e começou de novo.

## O que cabe e o que não cabe

| Mudança | Hot reload |
| --- | --- |
| O miolo de um método | Sim |
| Acrescentar método, propriedade ou classe | Sim |
| Mudar uma página Razor ou um CSS | Sim |
| Mudar a classe base | Não. Reinicia |
| O código que só roda uma vez, na abertura | Troca, e ninguém o chama de novo |
| Instalar um pacote, mudar o csproj | Reinicia |

As mudanças que não cabem têm um apelido na documentação: *rude edits*, edições rudes. Rodamos no modo sem perguntas (`--non-interactive`), que reinicia direto. Em um terminal comum, o watch pergunta antes se você quer reiniciar.

A penúltima situação confunde muito. Em uma API, quase tudo no `Program.cs` é executado na **abertura**: rotas, serviços, configuração. Você muda, o watch diz que aplicou, e nada acontece. Aperte **Ctrl+R**, e ele reinicia.

## O que fica na memória

Como o programa não parou, as variáveis mantêm o valor. Isso é ótimo para ajustar uma tela depois de cinco cliques. E engana quando você muda o valor **inicial** de algo: o inicial já passou.

```ramos
Salvei e não mudou nada. Por quê?
Há erro de compilação no terminal -> Corrija. Ele espera a próxima versão
O código só roda na abertura -> Ctrl+R
É um valor que já está guardado na memória -> Ctrl+R
Estou rodando com dotnet run, sem watch -> Ele não vigia nada
O arquivo está em contêiner ou pasta de rede -> Ligue DOTNET_USE_POLLING_FILE_WATCHER=1
```

## Outros usos

```bash
dotnet watch test
dotnet watch --no-hot-reload
```

O primeiro roda os [testes](/conceitos/testes-com-xunit-no-dotnet) a cada vez que você salva. É um ritmo gostoso: escreve, salva, olha o resultado, sem tirar a mão do teclado. O segundo sempre reinicia, para quem prefere não pensar no assunto.

Em projetos web, o watch ainda recarrega a página do navegador sozinho.

O Visual Studio, o Rider e o VS Code com o C# Dev Kit têm o hot reload no botão de chama, funcionando junto com o [depurador](/conceitos/depurar-com-pontos-de-parada-em-csharp).

## Editor, watch ou run

| Situação | Use |
| --- | --- |
| Ajustando uma tela ou uma resposta da API | `dotnet watch` |
| Procurando um defeito passo a passo | O depurador do editor |
| Medindo velocidade | `dotnet run -c Release`. O watch usa Debug |
| No servidor | O programa [publicado](/conceitos/publicar-dependente-do-runtime-autossuficiente-e-arquivo-no-dotnet) |

> [!nao] Configuração também é vigiada
>
> O `appsettings.json` de uma API recarrega sozinho, com ou sem watch, para quem lê com `IOptionsMonitor` ou `IOptionsSnapshot`. Veja [o padrão Options](/conceitos/o-padrao-options-no-aspnet).

> [!atencao] Funcionou no hot reload
>
> Depois de muitas trocas em cima do mesmo programa, a memória pode estar em um estado que **nunca** existiria ao abrir do zero. Antes de dar a tarefa por pronta, pare tudo, rode de novo e teste uma vez com o programa limpo.
