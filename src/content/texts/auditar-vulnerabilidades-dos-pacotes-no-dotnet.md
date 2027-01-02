> [!definicao]
>
> Quando alguém descobre uma falha de segurança em um pacote, ela é publicada em uma lista. **Auditar** é comparar os pacotes do seu projeto com essa lista. O .NET faz isso sozinho, a cada vez que baixa ou confere os [pacotes](/conceitos/nuget-usar-pacotes-no-dotnet).

> [!analogia] O recall do carro
>
> O seu carro anda bem. Na segunda, a fábrica anuncia: "modelos de 2024, **troquem o freio**". Nada mudou no carro, e mesmo assim ele deixou de ser seguro para você usar sem conferir. O aviso cita o **modelo** e a peça. Talvez o defeito esteja em uma peça que a fábrica comprou **de outra**, com um nome que você nunca ouviu. Quem ignora a carta continua andando, até o dia em que precisa frear.

```animacao
recall-do-carro-cs
```

## Receber o aviso

O `Newtonsoft.Json` 12 é uma versão antiga, com uma falha conhecida. Um projeto de teste com ela:

```bash
dotnet new console -o Loja
dotnet package add Newtonsoft.Json --version 12.0.1 --project Loja
dotnet build Loja
```

```text saída
warning NU1903: Package 'Newtonsoft.Json' 12.0.1 has a known high severity vulnerability, https://github.com/advisories/GHSA-5crp-9r3c-p9vr
```

O programa compila. O aviso traz três coisas: o pacote com a versão, a **gravidade** e o endereço da ficha, onde se lê o que o atacante consegue fazer.

| Código | Gravidade |
| --- | --- |
| `NU1901` | Baixa |
| `NU1902` | Moderada |
| `NU1903` | Alta |
| `NU1904` | Crítica |
| `NU1900` | Não foi possível consultar a lista |

Para a relação completa, sem compilar:

```bash
dotnet package list --vulnerable --include-transitive --project Loja
```

```text saída
  Determining projects to restore...
Loja/Loja.csproj : warning NU1903: Package 'Newtonsoft.Json' 12.0.1 has a known high severity vulnerability, https://github.com/advisories/GHSA-5crp-9r3c-p9vr
  All projects are up-to-date for restore.

The following sources were used:
   https://api.nuget.org/v3/index.json

Project `Loja` has the following vulnerable packages
   [net10.0]:
   Top-level Package      Requested   Resolved   Severity   Advisory URL
   > Newtonsoft.Json      12.0.1      12.0.1     High       https://github.com/advisories/GHSA-5crp-9r3c-p9vr
```

## Consertar

```bash
dotnet package update --vulnerable --project Loja
```

```text saída
Updating packages with security advisories in Loja
  Loja:
    Updating Newtonsoft.Json 12.0.1 to 13.0.1.

Updated 1 packages in 1 scanned packages.
```

O comando, que chegou com o SDK 10, subiu para a **primeira** versão sem falhas conhecidas, e não para a mais nova. É a menor mudança que resolve. Depois dele, rode os testes.

## Quando a falha está na carona

Na maior parte das vezes o pacote com problema não é um que você pediu. Em projetos para o .NET 10 ou mais novo, esses também são conferidos. Nos anteriores, só os diretos, a não ser que você ligue com `<NuGetAuditMode>all</NuGetAuditMode>`.

**A falha está em um pacote que não pedi**

```fluxo
Quem trouxe? | dotnet nuget why mostra o caminho
Suba quem você pediu | Talvez a versão nova já traga o corrigido
Não há versão nova? | Peça você mesmo o pacote corrigido, direto
Anote | Quando o outro se atualizar, tire a sua linha
```

Com [versões centrais](/conceitos/versoes-centrais-de-pacotes-no-dotnet), o terceiro passo é uma linha na tabela, com a opção que fixa também os de carona.

## Aviso ou erro?

Ninguém lê avisos por muito tempo. Um meio-termo que funciona é barrar só os graves, no `Directory.Build.props`:

```xml
<PropertyGroup>
  <WarningsAsErrors>$(WarningsAsErrors);NU1903;NU1904</WarningsAsErrors>
</PropertyGroup>
```

Pense no efeito: uma falha publicada às três da tarde faz a compilação parar às três e um, sem ninguém ter mudado nada. Para a segurança, é o que se quer. Para quem precisa publicar uma correção urgente, atrapalha.

Por isso a documentação sugere uma conferência **separada**, agendada, que falha sozinha e avisa a equipe. Um jeito é ligar a regra só quando alguém passa uma propriedade, que aqui batizamos de `Auditoria`:

```xml
<PropertyGroup Condition="'$(Auditoria)' == 'true'">
  <WarningsAsErrors>$(WarningsAsErrors);NU1901;NU1902;NU1903;NU1904</WarningsAsErrors>
</PropertyGroup>
```

```bash
dotnet restore -p:Auditoria=true
```

Se você já trata todos os avisos como erros, `WarningsNotAsErrors` com os mesmos códigos tira os da auditoria da regra.

## Calar um aviso, com motivo

Às vezes a ficha descreve algo que o seu programa não faz. Dá para calar **aquele** aviso, e só ele:

```xml
<ItemGroup>
  <!-- Não lemos JSON de fora com este pacote. Rever em março. -->
  <NuGetAuditSuppress Include="https://github.com/advisories/GHSA-5crp-9r3c-p9vr" />
</ItemGroup>
```

Escreva o porquê e a data. Um aviso calado sem explicação vira um mistério em seis meses. Desligar tudo, com `NuGetAudit` em `false`, é arrancar a caixa de correio.

```ramos
Chegou um aviso. O que faço?
Há versão corrigida -> Suba hoje, teste e publique
É de carona -> nuget why, e suba quem trouxe
Não há correção, e a falha me atinge -> Troque de pacote, ou tire a função do ar
Não há correção, e não me atinge -> Cale só esse, com motivo e data
```

## O que a auditoria não vê

Ela conhece as falhas **publicadas**. Não aponta uma que ninguém descobriu, nem um pacote mal-intencionado recém-chegado, nem erros do **seu** código. Também não cobre a imagem do contêiner, nem o próprio .NET, que precisa das correções mensais. Uma verificação do [checklist de produção](/conceitos/checklist-de-producao-do-aspnet) reúne essas partes.

> [!nao] Robôs que sobem versões
>
> O Dependabot, do GitHub, e o Renovate abrem um pedido de alteração quando sai uma correção. Você olha os testes e aceita. Em uma equipe pequena, é o que mantém isso em dia de verdade.

> [!atencao] Está limpo, então está seguro
>
> "Nenhum pacote vulnerável" vale para o **instante** da consulta. Um sistema parado há um ano, sem nenhuma alteração, acumula falhas sem compilar uma vez sequer. Agende a conferência também para os projetos em que ninguém mexe.
