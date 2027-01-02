> [!definicao]
>
> Conferir um JSON de quarenta campos com quarenta `Assert` é cansativo, e o quadragésimo primeiro campo passa despercebido. Um **teste de aprovação** guarda a resposta inteira em um **arquivo**. Você lê, aprova, e ele avisa quando algo mudar.

> [!analogia] A foto da vitrine
>
> A vitrine ficou pronta, e a gerente tira uma **foto**. Toda manhã, a ajudante compara a vitrine com a foto. Não precisa de uma lista com "três camisas, a azul à esquerda". Mudou algo? Ou alguém esbarrou, e se arruma, ou a mudança foi de propósito, e se tira **outra foto**.

```animacao
foto-da-vitrine-cs
```

## Fotografar

```csharp Recibo.cs
public record Item(string Peca, decimal Preco);

public record Recibo(Guid Id, string Cliente, DateTimeOffset Quando, List<Item> Itens)
{
    public decimal Total => Itens.Sum(i => i.Preco);
}
```

```csharp ReciboTestes.cs
public class ReciboTestes
{
    [Fact]
    public Task Recibo_de_duas_pecas() => Verify(new Recibo(
        Guid.NewGuid(), "Ana", DateTimeOffset.Now,
        [new("camisa", 9m), new("vestido", 38m)]));
}
```

Na primeira vez, o teste **falha**: ainda não há foto aprovada. Ele escreve `ReciboTestes.Recibo_de_duas_pecas.received.txt`:

```text a foto recebida
﻿{
  Id: Guid_1,
  Cliente: Ana,
  Quando: DateTimeOffset_1,
  Itens: [
    {
      Peca: camisa,
      Preco: 9.0
    },
    {
      Peca: vestido,
      Preco: 38.0
    }
  ],
  Total: 47.0
}
```

O Guid e a data, que mudam a cada rodada, viraram `Guid_1` e `DateTimeOffset_1`. Está certo? Então se aprova, renomeando:

```bash
mv ReciboTestes.Recibo_de_duas_pecas.{received,verified}.txt
```

O arquivo `.verified.txt` vai para o Git. O `.received.txt`, para o `.gitignore`.

## Quando muda

Alguém acrescentou um campo ao recibo:

```bash
sed -i 's/    public decimal Total/    public string Cpf => "000.000.000-00";\n    public decimal Total/' Recibo.cs
dotnet test
```

```text a diferença entre as fotos
+  Cpf: 000.000.000-00,
```

Um CPF ia sair no recibo impresso. Nenhum `Assert` teria notado um campo **a mais**. Ao rodar no seu computador, a biblioteca abre a ferramenta de comparação com os dois lados.

## Onde brilha

| Uso | Por quê |
| --- | --- |
| Resposta da API | Mostra campo novo, sumido ou renomeado |
| Documento OpenAPI | Mudança de contrato aparece na revisão |
| E-mail e relatório em HTML | Ninguém quer conferir à mão |
| SQL gerado pelo EF | Percebe uma consulta que piorou |
| Código antigo sem testes | Fotografe tudo antes de mexer |

## Tirar o que varia

```csharp trecho
await Verify(resposta)
    .ScrubMember("traceId")
    .ScrubLinesContaining("gerado em")
    .UseParameters(papel);
```

## Um cuidado

A foto diz que **mudou**. Não diz se estava **certo**. Aprovar sem ler é guardar o defeito como verdade. Para regras, como o cálculo do desconto, prefira o teste comum, com o valor escrito por você.

> [!nao] Aprovar no automático
>
> Cinquenta fotos mudaram, e a pessoa aceita todas sem olhar. A rede deixou de existir. Fotos pequenas, com nome claro, são lidas. Fotos de mil linhas, não.

> [!atencao] Quem paga
>
> O código é aberto, mas os pacotes lançados **depois de 1º de setembro de 2026** têm uma taxa de manutenção para empresas que faturam a partir de 10 mil dólares por ano e para órgãos públicos. Pessoas e projetos abertos sem receita são isentos. Da versão 33 em diante, o projeto **não compila** até você declarar em qual caso está. Os exemplos daqui usam a 31.28.0, anterior à regra.
