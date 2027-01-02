> [!definicao]
>
> Todo mês de **novembro** sai uma versão do .NET. As de número **par** são **LTS** (*Long Term Support*, suporte longo): recebem correções por 3 anos. As de número **ímpar** são **STS** (*Standard Term Support*, suporte padrão): 2 anos.

> [!analogia] A garantia da máquina
>
> Rute precisa de uma lavadora nova. O vendedor mostra duas, **igualmente boas**. Uma tem garantia de três anos. A outra é o modelo mais recente, com garantia de dois. Nos dois casos, quando a garantia vence, a máquina **continua lavando**. Só que, se aparecer um defeito, ninguém mais vem consertar.

```animacao
garantia-da-lavadora-cs
```

## O que é suporte

Enquanto uma versão tem suporte, a Microsoft publica correções, quase todo mês. Muitas fecham **falhas de segurança**. Quando o suporte acaba, o programa não para, mas uma falha descoberta depois fica aberta para sempre.

Para uma API na internet, isso é sério. Por isso, versão vencida em produção é tratada como problema a resolver.

A qualidade é a mesma nos dois tipos. O que muda é **só o prazo**.

## O calendário

| Versão | Saiu em | Tipo | Suporte até |
| --- | --- | --- | --- |
| .NET 8 | novembro de 2023 | LTS | 10 de novembro de 2026 (vencido) |
| .NET 9 | novembro de 2024 | STS | 10 de novembro de 2026 (vencido) |
| .NET 10 | novembro de 2025 | LTS | 14 de novembro de 2028 |
| .NET 11 | novembro de 2026 | STS | 14 de novembro de 2028 |

Repare na coincidência: a 10 e a 11 vencem **no mesmo dia**. A 10 saiu um ano antes e tem um ano a mais de garantia. Dá empate.

As datas vêm da página oficial de suporte do .NET, lida em janeiro de 2027. Antes de decidir por uma empresa, confira a página de novo.

## Como ler o número

Vamos ver qual versão está instalada:

```bash
dotnet --version
```

```text saída
10.0.405
```

Esse é o número do **SDK**, o kit de programar. Ele tem três partes:

| Parte | No exemplo | O que diz |
| --- | --- | --- |
| Primeira | `10` | A versão do .NET |
| Segunda | `0` | Quase sempre zero |
| Terceira | `405` | A centena é a geração do kit; o final é a correção |

O **runtime**, que é quem executa, tem outra numeração. Um programa consegue dizer em qual está rodando:

```csharp versao.cs
using System.Runtime.InteropServices;

Console.WriteLine(RuntimeInformation.FrameworkDescription);
```

```bash
dotnet run versao.cs
```

```text saída
.NET 10.0.16
```

Kit 10.0.405 e runtime 10.0.16 andam juntos. Os números são diferentes mesmo, e está tudo certo.

## A linguagem vem junto

Cada .NET chega com uma versão de C#:

| .NET | C# |
| --- | --- |
| 8 | 12 |
| 9 | 13 |
| 10 | 14 |
| 11 | 15 |

Você não instala o C# separado. Trocou o SDK, ganhou o C# dele.

## Qual eu uso?

```ramos
Qual é a sua situação?
Estou aprendendo -> .NET 10, o desta trilha
Sistema de empresa, começando agora -> .NET 10, porque bibliotecas e nuvem já o conhecem bem
Preciso de algo que só existe no 11 -> .NET 11
Meu sistema está no 8 ou no 9 -> Planeje subir para o 10: o suporte acabou
```

Nesta trilha, tudo roda no **.NET 10**. Quando um recurso for do .NET 11 ou do C# 15, o texto avisa.

> [!nao] Dá para ter duas versões na mesma máquina
>
> Sim. Elas ficam lado a lado, cada uma na sua pasta, sem briga. Um arquivo chamado `global.json` diz qual usar em cada projeto, e `dotnet --list-sdks` mostra todas.

> [!atencao] LTS não quer dizer "instale e esqueça"
>
> Os três anos só valem para quem aplica as correções. Um .NET 10 parado na primeira versão, de novembro de 2025, tem as mesmas falhas já conhecidas e publicadas. Atualizar o número do fim é rápido e raramente quebra alguma coisa.
