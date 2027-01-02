> [!definicao]
>
> **SDK** quer dizer *Software Development Kit*, kit de desenvolvimento. É um pacote só, com tudo o que você precisa para criar programas em C#: o compilador, o motor que executa e a ferramenta `dotnet`, que se usa no terminal.

> [!analogia] Antes de abrir a loja
>
> No primeiro dia, antes de receber qualquer roupa, Rute ligou a água, ligou a luz e pôs **uma máquina vazia para girar**. Não lavou nada. Ela só queria saber se o encanamento estava certo. Instalar o SDK é ligar a água e a luz. O comando `dotnet --version` é a máquina vazia girando.

```animacao
maquina-vazia-girando-cs
```

Os comandos de instalação abaixo são da documentação oficial, lida em janeiro de 2027. Use só os do seu sistema.

## Windows

Abra o **Terminal** (tecla Windows, digite "terminal") e rode:

```bash
winget install Microsoft.DotNet.SDK.10
```

O `winget` é o instalador de programas que já vem no Windows 11. Se preferir clicar, baixe em `dotnet.microsoft.com/download`, escolha **.NET 10**, coluna **SDK**, linha **Windows x64**, e vá avançando.

## Linux (Ubuntu)

O .NET 10 está na loja do próprio Ubuntu, nas versões 24.04 e 26.04:

```bash
sudo apt-get update
sudo apt-get install -y dotnet-sdk-10.0
```

O `sudo` pede a sua senha, porque instalar programas mexe no sistema. Ao digitar a senha nada aparece na tela. É assim mesmo.

Outras distribuições têm página própria na documentação. Os nomes dos pacotes costumam ser iguais.

## macOS

Baixe o instalador em `dotnet.microsoft.com/download`. Escolha **Arm64** se o seu Mac tem chip da Apple (M1 em diante) e **x64** se tem chip Intel.

## O teste

Feche o terminal, abra **outro** e rode:

```bash
dotnet --version
```

```text saída
10.0.405
```

Apareceu um número começando com `10`? Está instalado. O resto do número pode ser diferente, porque as correções saem todo mês.

Agora a máquina gira de verdade. Este comando passa uma linha de C# direto para o `dotnet`, sem criar arquivo:

```bash
echo 'Console.WriteLine("A máquina girou!");' | dotnet run -
```

```text saída
A máquina girou!
```

No Windows, o PowerShell escreve parecido: `'Console.WriteLine("A maquina girou!");' | dotnet run -`.

## O que foi instalado

| Peça | Para que serve |
| --- | --- |
| Compilador (Roslyn) | Transforma C# em IL |
| Runtime do .NET | Executa programas |
| Runtime do ASP.NET Core | Executa programas da web |
| Ferramenta `dotnet` | Recebe os seus comandos |
| Modelos de projeto | Pontos de partida prontos |

Para ver todos os SDKs da máquina, use `dotnet --list-sdks`. Para ver os motores, `dotnet --list-runtimes`.

## Quando dá errado

```ramos
O que apareceu no terminal?
"dotnet" não é reconhecido ou command not found -> Feche todas as janelas de terminal e abra uma nova
Ainda não achou -> Reinicie o computador e confira se a instalação terminou
No .NET SDKs were found -> Foi instalado só o runtime: instale o SDK
Um número que não começa com 10 -> Há outra versão na máquina; rode dotnet --list-sdks
```

O primeiro caso tem explicação. O terminal lê a lista de programas do sistema **quando abre**. Uma janela aberta antes da instalação não sabe da novidade.

> [!nao] E em um servidor?
>
> Lá se instala só o *runtime*, que é menor: `aspnetcore-runtime-10.0` no Ubuntu. Quem vai apenas rodar não precisa do compilador.

> [!atencao] Não misture duas fontes no Linux
>
> Instalar o .NET pela loja do Ubuntu e também pelo repositório da Microsoft põe uma parte em cada pasta, e o resultado são erros do tipo "SDK não encontrado" com tudo instalado. Escolha uma fonte e fique nela.
