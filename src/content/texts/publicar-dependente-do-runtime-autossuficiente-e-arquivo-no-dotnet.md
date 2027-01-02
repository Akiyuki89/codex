> [!definicao]
>
> **Publicar** é preparar a pasta que vai para outra máquina. A decisão principal é se o .NET **já está lá** ou se vai **junto**. No primeiro caso, o programa é *dependente do runtime* (*framework-dependent*). No segundo, é *autossuficiente* (*self-contained*).

> [!analogia] A mala para a casa de praia
>
> Se a casa é **mobiliada**, você leva só as roupas: uma mochila. Se é **vazia**, leva colchão, panela e fogão, e precisa de um caminhão. O caminhão pesa, mas funciona em qualquer casa, e você sabe que o fogão é o seu. Há quem ponha **tudo em uma caixa só**, para não perder nada no caminho. E há quem, antes de fechar, **tire o que nunca usa**. Cuidado: o abridor de latas parece inútil até a primeira lata.

```animacao
mala-para-a-praia-cs
```

## O programa

```csharp Program.cs
Console.WriteLine($"balcão aberto no .NET {Environment.Version.Major}");
```

## Casa mobiliada

```bash
dotnet publish -o mochila
ls mochila
dotnet mochila/Balcao.dll
```

```text saída
Balcao
Balcao.deps.json
Balcao.dll
Balcao.pdb
Balcao.runtimeconfig.json
balcão aberto no .NET 10
```

Cinco arquivos pequenos. O `publish` já monta em **Release**, o modo rápido. Não entregue a pasta `bin` do `build`: ela pode ter restos e está em Debug.

A `Balcao.dll` serve a qualquer sistema que tenha o .NET 10. O executável `Balcao`, ao lado, só ao sistema em que foi feito.

## Casa vazia

Para levar o .NET junto, é preciso dizer **para qual** sistema e processador:

```bash
dotnet publish -r linux-x64 --self-contained -o caminhao
./caminhao/Balcao
```

```text saída
balcão aberto no .NET 10
```

| Código | Máquina |
| --- | --- |
| `win-x64` | Windows comum |
| `win-arm64` | Windows em processador Arm |
| `linux-x64` | A maioria dos servidores |
| `linux-arm64` | Servidores Arm e Raspberry Pi de 64 bits |
| `linux-musl-x64` | Alpine, comum em contêineres |
| `osx-arm64` | Mac com chip da Apple |

Dá para publicar para Windows estando no Linux. Só não dá para **testar** ali.

## Tudo em uma caixa, e a mala enxuta

```bash
dotnet publish -r linux-x64 --self-contained -p:PublishSingleFile=true -o caixa
dotnet publish -r linux-x64 --self-contained -p:PublishSingleFile=true -p:PublishTrimmed=true -o enxuta
```

O tamanho de cada entrega, e quantos arquivos:

```text saída
mochila    93K     4 arquivos
caminhao   79M   191 arquivos
caixa      71M     1 arquivos
enxuta     15M     1 arquivos
```

(O `.pdb`, que é o mapa para o depurador, ficou fora da conta dos arquivos.)

`PublishTrimmed` **corta** do .NET as partes que o seu código não alcança. Ele segue as chamadas e não vê o que só se descobre com o programa rodando, por [reflexão](/conceitos/reflexao-em-csharp). Se aparecerem avisos `IL`, pare e leia: são os abridores de lata.

O passo seguinte nessa direção é o [Native AOT](/conceitos/native-aot-no-dotnet), que dispensa até o JIT.

## Comparando

| | Dependente | Autossuficiente | Native AOT |
| --- | --- | --- | --- |
| Tamanho | Mínimo | Dezenas de MB | Poucos MB |
| .NET na outra máquina | Precisa | Não | Não |
| Correção de segurança do .NET | Atualiza-se a máquina | **Você** publica de novo | **Você** publica de novo |
| Serve a vários sistemas | A `.dll`, sim | Não | Não |

A linha da correção é a mais esquecida. Levar o .NET junto quer dizer que mantê-lo em dia passou a ser **seu** trabalho.

```ramos
Como publico?
API em contêiner, com a imagem oficial do .NET -> Dependente. O .NET já está na imagem
Servidor da empresa, com .NET mantido por alguém -> Dependente
Programa para pessoas que não sabem o que é .NET -> Autossuficiente, em arquivo único
Ferramenta pequena que abre e fecha -> Native AOT, se as bibliotecas deixarem
```

## Deixar escrito

Em vez de repetir opções no terminal, ponha no projeto:

```xml
<PropertyGroup>
  <RuntimeIdentifier>win-x64</RuntimeIdentifier>
  <SelfContained>true</SelfContained>
  <PublishSingleFile>true</PublishSingleFile>
</PropertyGroup>
```

Quem publica uma [API](/conceitos/publicar-uma-api-aspnet) encontra ali os passos do servidor, e há um caminho direto para [imagem de contêiner](/conceitos/imagem-sem-dockerfile-com-dotnet-publish).

> [!nao] ReadyToRun
>
> `-p:PublishReadyToRun=true` leva uma primeira tradução pronta para o processador, além do IL. O programa [abre mais depressa](/conceitos/jit-em-camadas-e-pgo-dinamico-no-dotnet), e os arquivos crescem. Combina com qualquer das opções acima.

> [!atencao] "You must install or update .NET"
>
> É a mensagem de quem recebeu a mochila e chegou a uma casa vazia, ou mobiliada com **outra versão**: um programa do .NET 10 não roda com o 8, nem com o 11 por padrão. Instale o runtime certo ou publique como autossuficiente. Para APIs, o runtime certo é o do **ASP.NET Core**, e não só o do .NET.
