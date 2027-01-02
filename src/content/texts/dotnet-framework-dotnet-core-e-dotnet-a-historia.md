> [!definicao]
>
> São três nomes da mesma família, em épocas diferentes. **.NET Framework** (2002) é o original, só para Windows. **.NET Core** (2016) é a reescrita, que roda em qualquer sistema. Em 2020 o segundo perdeu o sobrenome e virou só **.NET**.

> [!analogia] A mudança de endereço
>
> Uma lavanderia nasceu no térreo de **um prédio só**, com canos feitos sob medida para ele. Funcionava bem, mas não dava para abrir filial. Anos depois, os donos montaram uma loja **nova**, com peças que cabem em qualquer imóvel. Por um tempo existiram as duas, e os clientes se confundiam. Até que a nova ficou com o nome da família, e a antiga continua lá, atendendo os fregueses de sempre.

```animacao
loja-antiga-e-loja-nova-cs
```

## A linha do tempo

| Ano | O que aconteceu |
| --- | --- |
| 2000 | A Microsoft apresenta o C# e o .NET |
| 2002 | Sai o .NET Framework 1.0, só para Windows |
| 2004 | Sai o Mono 1.0, versão livre feita pela comunidade, que roda em Linux |
| 2014 | A Microsoft anuncia que vai abrir o código do .NET |
| 2016 | Sai o .NET Core 1.0, para Windows, Linux e macOS |
| 2019 | Sai o .NET Framework 4.8 e, no mesmo ano, o .NET Core 3.0 e o 3.1 |
| 2020 | Sai o .NET 5: o nome *Core* some |
| 2022 | Sai o .NET Framework 4.8.1, a última da linha antiga |
| 2025 | .NET 10 |
| 2026 | .NET 11 |

## Cadê o .NET 4 sem sobrenome?

Ele foi pulado de propósito. O .NET Core estava no 3.1, e a linha antiga já usava o 4. Um ".NET 4" novo seria confundido com o ".NET Framework 4". Então a conta foi direto para o **5**.

## Comparando os dois mundos

| | .NET Framework | .NET (Core e atual) |
| --- | --- | --- |
| Roda em | Só Windows | Windows, Linux, macOS |
| Como chega | Já vem no Windows | Você instala ou leva junto com o programa |
| Várias versões juntas | Uma só da linha 4 | Quantas quiser |
| Recursos novos | Parou | Todo ano |
| C# padrão | 7.3 | O mais novo |
| Web | ASP.NET, com IIS | ASP.NET Core, com Kestrel |

O Framework **não foi desligado**. Ele recebe correções de segurança junto com o Windows, e muita empresa tem sistemas grandes nele. O que ele não recebe são novidades.

## Como saber de qual um projeto é

Todo projeto de C# tem um arquivo `.csproj`. Procure nele a linha do *target framework*, que é a versão alvo:

```xml
<TargetFramework>net10.0</TargetFramework>
```

| O que está escrito | O que é |
| --- | --- |
| `net10.0`, `net11.0` | .NET atual |
| `netcoreapp3.1` | .NET Core, sem suporte |
| `net48`, `net472` | .NET Framework |
| `netstandard2.0` | Biblioteca feita para servir aos dois |

O truque está no **ponto**: `net10.0` tem ponto e é novo; `net48` não tem e é antigo.

## E o .NET Standard?

No tempo em que as duas lojas conviviam, quem fazia uma biblioteca queria atender às duas. O **.NET Standard** era um acordo: uma lista de recursos que todos prometiam ter. Hoje ele só interessa a quem ainda precisa servir ao Framework.

```ramos
O que eu faço com cada um?
Vou começar um projeto -> Use o .NET atual
Entrei em uma empresa com sistema em net48 -> Aprenda a manter e proponha migrar aos poucos
Achei um tutorial de Web Forms -> Procure outro: é da geração antiga
```

> [!nao] E o Xamarin?
>
> Era a ferramenta de aplicativos de celular com C#, herdeira do Mono. Saiu de linha em maio de 2024 e deu lugar ao .NET MAUI.

> [!atencao] Resposta antiga parece resposta boa
>
> Ao pesquisar um erro, você vai cair em páginas de 2012 com muitos votos. Elas falam do Framework, e o código pode nem compilar hoje. Ponha "ASP.NET Core" ou ".NET 10" na busca e olhe a data.
