> [!definicao]
>
> Um **pacote** é código pronto, feito por outra pessoa, que o seu projeto usa. **NuGet** é o sistema que baixa e organiza esses pacotes no .NET. A loja pública se chama **nuget.org**.

> [!analogia] A massa pronta de pastel
>
> Você pode fazer a massa: farinha, água, cachaça, rolo. Ou comprar o **pacote pronto** e cuidar do recheio, que é a sua especialidade. Só que o pacote tem **ingredientes**, e os ingredientes têm ingredientes. Quem é alérgico lê o rótulo inteiro. E quem depende de **uma marca** só sente quando ela some da prateleira, muda a receita ou passa a custar o dobro.

```animacao
massa-pronta-de-pastel-cs
```

## Instalar

```bash
dotnet new console -o Balcao
cd Balcao
dotnet package add Humanizer.Core.pt-BR --version 3.0.1
```

O comando antigo, `dotnet add package`, faz o mesmo. O que mudou foi uma linha na ficha do projeto:

```bash
grep PackageReference Balcao.csproj
```

```xml resposta
<PackageReference Include="Humanizer.Core.pt-BR" Version="3.0.1" />
```

Agora o código do pacote está à mão. O Humanizer escreve datas e números como gente fala:

```csharp Balcao/Program.cs
using Humanizer;

Console.WriteLine(DateTime.UtcNow.AddDays(-3).Humanize());
Console.WriteLine(TimeSpan.FromMinutes(95).Humanize(2));
Console.WriteLine(4.ToWords());
```

```bash
dotnet run
```

```text saída
3 dias atrás
1 hora, 35 minutos
quatro
```

Em um arquivo único, a mesma coisa vai na primeira linha: `#:package Humanizer.Core.pt-BR@3.0.1`.

## Quem veio de carona

Você pediu um. Vieram quantos?

```bash
dotnet package list --include-transitive
dotnet nuget why Balcao.csproj Humanizer.Core
```

```text saída
  Determining projects to restore...
  All projects are up-to-date for restore.
Project 'Balcao' has the following package references
   [net10.0]:
   Top-level Package           Requested   Resolved
   > Humanizer.Core.pt-BR      3.0.1       3.0.1

   Transitive Package      Resolved
   > Humanizer.Core        3.0.1

Project 'Balcao' has the following dependency graph(s) for 'Humanizer.Core':

  [net10.0]
  └── Humanizer.Core.pt-BR (v3.0.1)
      └── Humanizer.Core (v3.0.1)
```

- **Top-level** é o que você pediu.
- **Transitive** é o que veio junto, porque o primeiro precisa dele.

O `nuget why` responde a "por que isto está aqui?". Com vinte pacotes, os de carona passam de cem, e é neles que costumam se esconder [falhas de segurança](/conceitos/auditar-vulnerabilidades-dos-pacotes-no-dotnet).

## O que a versão quer dizer

`3.0.1` se lê em três partes: **maior**, **menor** e **correção**. Pelo combinado, mudar a maior avisa que algo pode quebrar.

| Na ficha | Significa |
| --- | --- |
| `3.0.1` | 3.0.1 ou mais nova, e o NuGet escolhe a **menor** que sirva a todos |
| `[3.0.1]` | Exatamente essa |
| `[3.0,4.0)` | Da 3.0 até antes da 4.0 |
| `3.*` | A mais nova da família 3, no momento de baixar |

O `3.*` é prático e traz surpresas: a compilação de amanhã pode usar outra versão, sem ninguém ter mudado nada. Prefira o número completo.

Para ver o que envelheceu, use `dotnet package list --outdated`. O resultado muda a cada semana.

Quer garantir que **todos** baixem o mesmo, inclusive os de carona? Ponha `<RestorePackagesWithLockFile>true</RestorePackagesWithLockFile>` na ficha. Nasce um `packages.lock.json`, que vai para o Git. No servidor, `dotnet restore --locked-mode` recusa qualquer diferença.

## Onde ficam

Os pacotes baixados vão para uma pasta da sua conta, `.nuget/packages`, usada por todos os projetos. A pasta do projeto fica leve, e nada de pacote vai para o Git.

A empresa pode ter a própria loja. O arquivo `nuget.config`, na raiz, diz onde procurar, e vale deixar claro de onde vem cada coisa:

```xml
<configuration>
  <packageSources>
    <clear />
    <add key="nuget.org" value="https://api.nuget.org/v3/index.json" />
    <add key="rute" value="https://pacotes.exemplo.com/v3/index.json" />
  </packageSources>
  <packageSourceMapping>
    <packageSource key="nuget.org"><package pattern="*" /></packageSource>
    <packageSource key="rute"><package pattern="Lavanderia.*" /></packageSource>
  </packageSourceMapping>
</configuration>
```

O mapeamento fecha uma porta: sem ele, alguém poderia publicar no nuget.org um pacote com o nome do **seu**, e o .NET baixar o do estranho.

## Escolher um pacote

**Antes de instalar**

```fluxo
Preciso mesmo? | Vinte linhas suas valem mais do que uma dependência
O .NET já tem? | JSON, HTTP, cache, logs e regex já vêm
Quem mantém? | Última versão, quantas pessoas, problemas em aberto
Qual a licença? | Alguns pacotes famosos passaram a ser pagos para empresas
O nome está certo? | Uma letra trocada pode ser outro dono
```

Na página do pacote, o selo de **prefixo reservado** mostra que o nome pertence àquele dono. Número de downloads ajuda, mas não prova qualidade.

```ramos
Instalo?
É um assunto difícil e perigoso: criptografia, datas, PDF -> Sim, um bem mantido
É uma função de uma linha -> Não
Está parado há anos, e ninguém responde -> Procure outro
A licença não combina com o seu uso -> Não, ou pague
```

> [!nao] restore, build e run
>
> `dotnet restore` baixa o que falta. `build` e `run` já o chamam sozinhos. Você o usa separado em servidores e no Docker, para aproveitar o que já foi baixado.

> [!atencao] Cada pacote roda com as suas permissões
>
> Um pacote mal-intencionado lê arquivos, variáveis de ambiente e senhas, como se fosse código seu. Alguns executam passos já na **compilação**. Não instale pelo nome que alguém, ou uma IA, sugeriu sem abrir a página dele no nuget.org: há nomes inventados à espera de quem confia.
