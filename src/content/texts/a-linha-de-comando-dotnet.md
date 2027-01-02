> [!definicao]
>
> `dotnet` é o programa de terminal que comanda tudo no .NET. Você escreve `dotnet`, um **verbo** (o que fazer) e, se quiser, detalhes. É o mesmo comando no Windows, no Linux, no macOS e no servidor.

> [!analogia] O interfone dos fundos
>
> No balcão há um interfone ligado aos fundos da lavanderia. Rute aperta e diz uma palavra: "**lava**", "**seca**", "**entrega**". Quem está lá atrás sabe o que cada palavra envolve: separar, pôr sabão, ligar a máquina certa. Ela não explica o passo a passo. Com o `dotnet` é igual: um verbo curto, e o trabalho grande acontece atrás da parede.

```animacao
interfone-dos-fundos-cs
```

Se a palavra **terminal** é nova para você, veja antes [terminal, shell e console](/conceitos/terminal-shell-e-console).

## Os verbos do dia a dia

| Comando | O que faz |
| --- | --- |
| `dotnet new` | Cria um projeto a partir de um modelo |
| `dotnet run` | Traduz, se preciso, e executa |
| `dotnet build` | Só traduz e aponta erros |
| `dotnet watch` | Roda e refaz a cada vez que você salva |
| `dotnet test` | Roda os testes |
| `dotnet package add` | Baixa um pacote pronto |
| `dotnet format` | Arruma espaços e estilo |
| `dotnet clean` | Apaga o que o build gerou |
| `dotnet publish` | Prepara a pasta que vai para o servidor |

Com os três primeiros você atravessa os dez módulos iniciais.

## Um passeio completo

**1. Criar.** `console` é o nome do modelo e `-o` diz em que pasta pôr:

```bash
dotnet new console -o Balcao
```

```text saída
The template "Console App" was created successfully.
```

A mensagem confirma: o modelo *Console App* foi criado.

**2. Entrar na pasta e rodar.** O modelo já vem com um programa pronto:

```bash
cd Balcao
dotnet run
```

```text saída
Hello, World!
```

**3. Só conferir.** O `build` é útil quando você quer saber se está tudo certo sem executar nada:

```bash
cd Balcao
dotnet build
```

```text saída
  Balcao -> bin/Debug/net10.0/Balcao.dll
Build succeeded.
    0 Warning(s)
    0 Error(s)
```

Zero avisos (*warnings*) e zero erros. A seta mostra onde ficou o resultado.

## run, build e a pasta que aparece

Depois do primeiro `build`, surgem duas pastas:

```arvore
Balcao/
├── Balcao.csproj # a ficha do projeto
├── Program.cs # o seu código
├── bin/ # o programa traduzido
└── obj/ # rascunhos do compilador
```

As pastas `bin` e `obj` são geradas. Pode apagar sem medo: o próximo `build` refaz. Por isso elas não vão para o Git.

**O que o dotnet run faz**

```fluxo
Olha se algo mudou | Comparando com a última vez
Baixa pacotes que faltam | O mesmo que dotnet restore
Traduz | O mesmo que dotnet build
Executa | O seu programa começa
```

## Passar dados para o programa

Tudo o que vem depois de `--` é entregue ao **seu** programa, e não ao `dotnet`:

```csharp etiqueta.cs
Console.WriteLine($"Etiqueta para: {args[0]}");
```

```bash
dotnet run etiqueta.cs -- Célia
```

```text saída
Etiqueta para: Célia
```

`args` é a lista do que chegou, e `args[0]` é o primeiro item. Em programação, a contagem começa no zero.

## Debug e Release

O .NET sabe montar de dois jeitos. **Debug** é o de quem está construindo: fácil de investigar e menos rápido. **Release** é o de entrega: mais rápido.

```bash
dotnet run -c Release etiqueta.cs -- Célia
```

`build` e `run` usam Debug se você não disser nada. Já o `publish` usa Release.

## Pedir socorro

Todo verbo aceita `--help`. Para a lista de modelos do `dotnet new`:

```bash
dotnet new list console
```

```text saída
These templates matched your input: 'console'

Template Name  Short Name  Language    Tags
-------------  ----------  ----------  --------------
Console App    console     [C#],F#,VB  Common/Console
```

A coluna *Short Name* é a palavra que se digita.

> [!atencao] Rodar na pasta errada
>
> O erro "Couldn't find a project to run" quer dizer que não há um `.csproj` na pasta em que o terminal está. Use `cd` para entrar na pasta do projeto, ou diga onde ele fica: `dotnet run --project Balcao`.
