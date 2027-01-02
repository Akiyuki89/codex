> [!definicao]
>
> Esta página junta o módulo em uma **lista para percorrer** antes de publicar, e de novo a cada poucos meses. Cada item leva ao artigo que explica.

> [!analogia] A volta do piloto
>
> O piloto com vinte mil horas de voo **ainda** dá a volta no avião com a lista na mão. Não é por não saber. É porque, no dia corrido, a memória pula um item, e é sempre aquele. A lista não substitui o conhecimento: protege contra a pressa.

```animacao
volta-do-piloto-cs
```

## Quem entra

- [ ] Todo endpoint nasce fechado, com [política padrão](/conceitos/autenticacao-e-autorizacao-no-aspnet), e os públicos são marcados.
- [ ] Cada endereço com número confere se o registro é [daquela pessoa](/conceitos/autorizacao-por-recurso-no-dotnet).
- [ ] Listas ignoram o dono vindo da consulta.
- [ ] Tokens de acesso duram minutos; os de renovação [são trocados a cada uso](/conceitos/refresh-token-no-aspnet).
- [ ] Emissor, destino e prazo do [JWT](/conceitos/jwt-no-aspnet) são conferidos.
- [ ] Senhas com [resumo lento](/conceitos/guardar-senhas-em-csharp), e bloqueio por tentativas.

## O que entra

- [ ] Entrada com [DTO próprio](/conceitos/mass-assignment-e-excesso-de-dados-no-aspnet) e [validada](/conceitos/validacao-embutida-nas-minimal-apis-no-aspnet).
- [ ] Nenhum SQL montado com [texto de fora](/conceitos/sql-injection-e-parametros-em-csharp).
- [ ] Listas com limite de itens, e corpo com tamanho máximo.
- [ ] [Arquivos](/conceitos/upload-seguro-no-aspnet) conferidos pelo conteúdo e com nome gerado.
- [ ] [Limite de chamadas](/conceitos/limite-de-requisicoes-no-aspnet), mais apertado no login.

## O que sai

- [ ] Resposta com DTO. Nenhuma entidade direta.
- [ ] Erros no formato [Problem Details](/conceitos/problem-details-no-aspnet), sem detalhe interno.
- [ ] Texto de visitante [escapado](/conceitos/xss-e-csrf-no-aspnet) na tela.
- [ ] [Cabeçalhos](/conceitos/https-hsts-e-cabecalhos-de-seguranca-no-aspnet) de segurança e HTTPS em tudo.
- [ ] [CORS](/conceitos/cors-no-aspnet) com as origens por extenso.
- [ ] Logs sem senha, token nem documento.

## Configuração

- [ ] `ASPNETCORE_ENVIRONMENT` é `Production`.
- [ ] [Segredos](/conceitos/segredos-em-producao-no-dotnet) fora do código e da imagem.
- [ ] Chaves do [Data Protection](/conceitos/data-protection-no-aspnet) guardadas e protegidas.
- [ ] Banco sem acesso pela internet, e usuário com o mínimo de permissões.
- [ ] Contêiner rodando sem ser administrador.
- [ ] Documentação da API fechada, se ela é interna.

## Pacotes

O NuGet sabe quais versões têm falha conhecida. Um projeto de teste, com um pacote antigo **de propósito**:

```xml Lavanderia.csproj
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <NuGetAuditMode>all</NuGetAuditMode>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="System.Text.Json" Version="8.0.0" />
    <PackageReference Include="Newtonsoft.Json" Version="12.0.1" />
  </ItemGroup>
</Project>
```

```bash
dotnet restore
dotnet list package --vulnerable --include-transitive
```

```text saída, resumida
Project Lavanderia has the following vulnerable packages
 > Newtonsoft.Json 12.0.1 12.0.1 High https://github.com/advisories/GHSA-5crp-9r3c-p9vr
 > System.Text.Json 8.0.0 8.0.0 High https://github.com/advisories/GHSA-hh2w-p6rv-4g7w
```

Desde o .NET 10, a conferência automática olha também os pacotes trazidos por outros. Para o build falhar quando achar um, ponha `NU1903;NU1904` em `WarningsAsErrors`: são os avisos de gravidade alta e crítica.

## O que vira teste

| Item | Teste |
| --- | --- |
| Tudo fechado | Percorrer todos os endpoints e esperar 401 sem login |
| Registro alheio | Ana cria, Davi tenta |
| Campo a mais na resposta | [Teste de aprovação](/conceitos/testes-de-aprovacao-com-verify-no-dotnet) |
| Cabeçalhos | Um teste que lê a resposta de `/` |
| Pacotes | O comando acima, toda noite, no CI |

O primeiro pega o endpoint novo de quem esqueceu, no mesmo dia.

## Onde a lista acaba

Ela pega o que é **conhecido**. Uma regra de negócio mal pensada, como um cupom que pode ser usado duas vezes ao mesmo tempo, não está em lista nenhuma. Para isso, desenhe o fluxo e pergunte a cada passo: "o que acontece se alguém fizer isto **fora de ordem**, duas vezes ou com o número de outro?".

> [!nao] A ferramenta não substitui
>
> Verificadores automáticos são bons em pacotes e cabeçalhos, e quase cegos para autorização. Um relatório limpo não quer dizer API segura.

> [!atencao] Diga como avisar
>
> Um arquivo em `/.well-known/security.txt`, com um contato, permite que quem achar uma falha avise **você** primeiro.
