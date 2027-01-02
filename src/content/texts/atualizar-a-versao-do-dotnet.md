> [!definicao]
>
> Todo novembro sai um **.NET novo**. Cada versão recebe correções por um tempo, e depois **para**. Atualizar é trocar o número no projeto, atualizar as bibliotecas e conferir o que mudou. Quem faz todo ano gasta uma tarde. Quem deixa cinco anos gasta meses.

> [!analogia] A revisão do carro
>
> Dez mil quilômetros: troca o óleo, olha o freio, uma hora. Quem pula todas as revisões não economiza. Um dia, o carro para na estrada, à noite, e a peça **não se fabrica mais**.

```animacao
revisao-do-carro-cs
```

## Quanto dura

| Versão | Tipo | Suporte até |
| --- | --- | --- |
| .NET 8 | Longo | 10 de novembro de 2026: **acabou** |
| .NET 9 | Curto | 10 de novembro de 2026: **acabou** |
| .NET 10 | Longo, 3 anos | 14 de novembro de 2028 |
| .NET 11 | Curto, 2 anos | 14 de novembro de 2028 |

Repare nas duas últimas: acabam **no mesmo dia**. Ficar na 10 ou ir para a 11 é uma escolha de ritmo, e não de segurança.

Dentro de uma versão, sai uma correção **todo mês**. Essas não quebram nada: instale sempre.

## 1. O que está velho

```csharp Program.cs
Console.WriteLine("oi");
```

```bash
dotnet list package --outdated
```

```text saída
Project `Loja` has the following updates to its packages
   [net10.0]: 
   Top-level Package       Requested   Resolved   Latest 
   > Dapper                2.1.35      2.1.35     2.1.100
   > FluentValidation      11.9.0      11.9.0     12.2.0 
```

Em uma API grande, a lista é longa. Suba primeiro as bibliotecas que **já dão para subir** na versão atual. Menos coisas mudando juntas no dia.

Troque também `--outdated` por `--vulnerable --include-transitive`. Essas têm pressa.

## 2. Mudar o número

Se cada projeto tem a sua linha, são dezenas de edições. Ponha em **um lugar só**:

```xml trecho de Directory.Build.props
<TargetFramework>net10.0</TargetFramework>
```

E mais três lugares que costumam ser esquecidos:

- `global.json`: a versão do SDK.
- `Dockerfile`: as **duas** linhas `FROM`.
- O servidor, se ele tem o .NET instalado.

## 3. Ler o que quebrou

Cada versão tem uma página oficial de **mudanças que quebram**. Procure por "breaking changes in .NET 10". Leia só o título dos itens, e abra os que falam do que você usa. São quinze minutos que poupam um dia.

O compilador acha boa parte. O que ele **não acha** é mudança de comportamento: a resposta que vinha com 302 e agora vem com 401, o `null` que aparecia no JSON e sumiu. Para isso servem os testes de integração.

## 4. Publicar com calma

**Uma semana**

```fluxo
Branch nova -> Compila sem avisos -> Testes -> Ambiente de ensaio por uns dias -> Uma cópia em produção -> Todas
```

Não misture com novidades. Uma versão que só troca o .NET é fácil de **desfazer**.

## As ferramentas

O antigo **Upgrade Assistant** foi aposentado pela Microsoft. O lugar dele é do agente de **modernização do GitHub Copilot**, no Visual Studio, que pede assinatura. Para ir de uma versão moderna a outra, o roteiro à mão costuma bastar.

Pular versões pode: do 6 direto ao 10. Leia as páginas de mudanças de **todas** as que pulou.

## Par ou ímpar

```ramos
Como é a sua equipe?
Atualiza todo ano, com bons testes -> Vá em todas
Muitos sistemas, pouca gente -> Só as pares
Biblioteca usada por outros -> Dê suporte a mais de uma, com TargetFrameworks
```

> [!nao] De graça, mais rápido
>
> Muita gente troca só o número e vê a API gastar menos memória. Meça antes e depois, com o mesmo teste de carga. É um ótimo argumento para conseguir o tempo da próxima.

> [!atencao] Previews
>
> Em setembro já dá para testar a versão que sai em novembro. Ponha o CI para compilar com ela **também**, sem exigir que passe. Os problemas chegam com dois meses de folga.
