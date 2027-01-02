> [!definicao]
>
> Um **contexto delimitado** é a fronteira dentro da qual uma palavra tem **um** sentido. "Peça", na lavagem, tem tecido e mancha. Na cobrança, tem preço. Em vez de uma classe `Peca` que serve a todos, cada contexto tem **a sua**.

> [!analogia] A palavra manga
>
> Na feira, manga é fruta. Na costureira, é parte da camisa. Ninguém faz **um cadastro de mangas** com "doçura" e "comprimento do punho". Cada lugar usa a palavra do seu jeito, e dá certo. Confusão só quando um precisa falar com o outro. Aí, alguém **traduz**.

```animacao
palavra-manga-cs
```

## A classe que tentou servir a todos

```csharp trecho: ruim
public class Peca
{
    public string Tecido { get; set; }          // lavagem
    public int? TemperaturaMaxima { get; set; } // lavagem
    public decimal? Preco { get; set; }         // cobrança
    public string? CodigoFiscal { get; set; }   // cobrança
    public string? Cabide { get; set; }         // entrega
}
```

Metade dos campos está sempre vazia. Ninguém sabe quais são obrigatórios, porque **depende de quem pergunta**. E toda área mexe no mesmo arquivo.

## Cada sala com o seu modelo

```csharp contextos.cs
var naLavagem = new Lavagem.Peca("vestido", Lavagem.Tecido.Seda);
Console.WriteLine($"lavagem: {naLavagem.Nome}, {naLavagem.Ciclo}");

var naCobranca = Cobranca.DaLavagem.Traduzir(naLavagem);
Console.WriteLine($"cobrança: {naCobranca.Descricao}, R$ {naCobranca.Preco:0.00}");

namespace Lavagem
{
    enum Tecido { Algodao, Seda }
    record Peca(string Nome, Tecido Tecido)
    {
        public string Ciclo => Tecido is Tecido.Seda ? "delicado, 30 graus" : "normal, 60 graus";
    }
}

namespace Cobranca
{
    record Item(string Descricao, decimal Preco);   // aqui, "peça" é uma linha da conta

    static class DaLavagem   // o tradutor: o único que conhece os dois lados
    {
        public static Item Traduzir(Lavagem.Peca p) =>
            new($"Lavagem de {p.Nome}", p.Tecido is Lavagem.Tecido.Seda ? 38m : 9m);
    }
}
```

```bash
dotnet run contextos.cs
```

```text saída
lavagem: vestido, delicado, 30 graus
cobrança: Lavagem de vestido, R$ 38,00
```

## A linguagem de todos

O código usa as palavras das **pessoas daquela área**. Se a Rute diz "dar baixa", o método é `DarBaixa`, e não `AtualizarStatus`. Chama-se **linguagem ubíqua**: a mesma na conversa, no quadro e no código.

Um sinal de fronteira é ouvir: "depende, para a gente isso quer dizer outra coisa".

## Na solução

| Contexto | Projeto | Schema | Palavras |
| --- | --- | --- | --- |
| Lavagem | `Lavagem` | `lavagem` | Peça, mancha, ciclo, máquina |
| Entregas | `Entregas` | `entregas` | Volume, rota, parada |
| Cobrança | `Cobranca` | `cobranca` | Conta, item, parcela |

Na prática, é a mesma divisão do [monólito modular](/conceitos/monolito-modular-em-dotnet). O contexto é a ideia, e o módulo é a parede.

## Falar com um sistema de fora

A transportadora manda `{"st": 4, "dt": "20270111"}`. Se esses nomes entrarem no seu código, o modelo **dela** vira o seu. Ponha um tradutor na porta, a **camada anticorrupção**:

```csharp trecho
public Entrega Traduzir(RespostaDaParceira r) => new(
    Situacao: r.St switch { 1 => Situacao.Coletada, 4 => Situacao.Entregue, _ => Situacao.Desconhecida },
    Quando: DateOnly.ParseExact(r.Dt, "yyyyMMdd"));
```

O número 4 aparece **uma vez** no sistema inteiro.

## Como achar as fronteiras

1. Junte quem trabalha em cada área e peça que contem **o que acontece**, em ordem.
2. Escreva cada fato em um papel: pedido aberto, peça lavada, conta paga.
3. Veja onde muda **quem fala** e onde uma palavra muda de sentido.

Não precisa de nenhum programa. Uma parede e duas horas bastam para o primeiro rascunho.

> [!nao] Um contexto por tabela
>
> `Clientes`, `Pedidos` e `Enderecos` como três contextos obrigam toda ação a atravessar os três. A fronteira segue o **trabalho das pessoas**, e não o desenho do banco.

> [!atencao] Repetir o nome do cliente
>
> Cobrança guarda o nome que estava na conta **naquele dia**. Não é cópia desnecessária: é o que o documento precisa mostrar, mesmo que a Ana mude de nome depois.
