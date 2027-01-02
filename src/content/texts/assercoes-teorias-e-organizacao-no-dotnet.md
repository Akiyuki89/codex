> [!definicao]
>
> **Asserção** é a frase que confere: "esperava isto". **Teoria** é um teste só, que roda com **vários dados**. Com as duas bem usadas, poucos métodos cobrem muitas situações.

> [!analogia] A prova com gabarito
>
> O professor não escreve trinta provas. Escreve **uma**, e um **gabarito** com trinta linhas. Na correção, "errado" não ajuda ninguém; "na questão 12, você marcou B, e era D" ajuda. A teoria é a prova com o gabarito. A boa asserção é a que diz a questão e as duas respostas.

```animacao
prova-com-gabarito-cs
```

## Uma teoria para as bordas

O código é o do artigo anterior, ainda com o `>=` trocado por engano:

```csharp BordasTestes.cs
public class BordasTestes
{
    public static TheoryData<decimal, decimal> Gabarito => new()
    {
        { 0.1m, 15m },       // muito pouco: mínimo
        { 2.14m, 15m },      // ainda no mínimo
        { 2.15m, 15.05m },   // passou do mínimo
        { 10m, 70m },        // exatos dez: sem desconto
        { 10.1m, 63.63m },   // um pouco mais: com desconto
    };

    [Theory, MemberData(nameof(Gabarito))]
    public void Preco_por_peso(decimal quilos, decimal esperado) =>
        Assert.Equal(esperado, Tabela.Preco(quilos));
}
```

O resultado:

```text saída
passed BordasTestes.Preco_por_peso(quilos: 2,15, esperado: 15,05)
passed BordasTestes.Preco_por_peso(quilos: 0,1, esperado: 15)
passed BordasTestes.Preco_por_peso(quilos: 2,14, esperado: 15)
failed BordasTestes.Preco_por_peso(quilos: 10, esperado: 70)
  Assert.Equal() Failure: Values differ
  Expected: 70
  Actual:   63,0
    at BordasTestes.Preco_por_peso(Decimal quilos, Decimal esperado) in BordasTestes.cs:14
passed BordasTestes.Preco_por_peso(quilos: 10,1, esperado: 63,63)
Test run summary: Failed!
  total: 5
  failed: 1
  succeeded: 4
```

A falha aponta a linha do gabarito. Em cada regra com limite, teste **os dois lados** e o próprio limite.

Quando os dados são textos, inteiros ou `bool`, dá para escrever o gabarito direto em cima do método:

```csharp trecho
[Theory]
[InlineData("Ana", 3, "normal")]
[InlineData("Hotel Sol", 80, "grande")]
public void Classifica(string cliente, int quilos, string esperado) =>
    Assert.Equal(esperado, new Pedido(cliente, quilos).Porte);
```

O `InlineData` aceita só constantes, e `decimal` não é uma delas. Por isso o primeiro exemplo usou `MemberData`, que aceita qualquer objeto.

## Escolher a asserção

| Em vez de | Prefira | Porque a falha diz |
| --- | --- | --- |
| `Assert.True(a == b)` | `Assert.Equal(b, a)` | Os dois valores |
| `Assert.True(lista.Count == 1)` | `var p = Assert.Single(lista)` | Quantos havia, e ainda devolve o item |
| `Assert.True(lista.Contains(x))` | `Assert.Contains(x, lista)` | A lista inteira |
| `Assert.NotNull(r); r.Nome…` | `Assert.Equal("Ana", r?.Nome)` | Menos linhas |
| Um `try` com `catch` | `Assert.Throws<T>(…)` | O que veio no lugar |
| Dez `Equal`, um por campo | `Assert.Equivalent(esperado, obtido)` | O campo diferente |

A ordem é **esperado, obtido**. Trocada, a mensagem mente.

Para conferir vários pontos e ver **todas** as falhas de uma vez:

```csharp trecho
Assert.Multiple(
    () => Assert.Equal("Ana", pedido.Cliente),
    () => Assert.Equal(38m, pedido.Total));
```

## Bibliotecas de asserção

Há quem prefira ler `total.ShouldBe(38m)`. São três conhecidas: **Shouldly** e **AwesomeAssertions** são livres; a **FluentAssertions** passou a exigir licença paga para uso comercial desde a versão 8. Confira antes de atualizar.

## Organizar

```arvore
Lavanderia.Testes
├── Precos
│   ├── TabelaTestes.cs
│   └── DescontoTestes.cs
├── Pedidos
│   └── CancelarPedidoTestes.cs
└── Apoio
    └── UmPedido.cs
```

As pastas seguem as do projeto. Testes lentos, com banco, costumam morar em **outro** projeto, para os rápidos rodarem o tempo todo.

## Montar objetos sem repetir

Um pedido tem dez campos, e o teste só se importa com um. Um *builder* deixa à vista **o que importa**:

```csharp trecho
var pedido = UmPedido.Pronto().DoCliente("Ana").ComQuilos(12).Criar();
```

Quando `Pedido` ganhar um campo obrigatório, você muda o builder, e não duzentos testes.

> [!nao] Lógica dentro do teste
>
> Um `if`, um `for` ou a mesma conta do código copiada no teste. Se a conta está errada nos dois, o teste passa. O esperado deve ser um **valor escrito por você**, feito à mão.

> [!atencao] Um motivo para falhar
>
> Cada teste deve quebrar por uma razão só. Se o nome precisa de "e", provavelmente são dois.
