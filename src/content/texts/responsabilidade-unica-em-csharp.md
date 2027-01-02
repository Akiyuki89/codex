> [!definicao]
>
> **Responsabilidade única** é a primeira letra do [SOLID](/conceitos/solid): cada classe deve ter **um motivo para mudar**. Motivo, aqui, é **uma pessoa ou área** que pede mudanças. Se o financeiro e o atendimento mexem na mesma classe, ela tem dois donos.

> [!analogia] O canivete e a cozinha
>
> O canivete corta, abre garrafa, serra e aparafusa. Cabe no bolso, e faz tudo **mais ou menos**. Se a lâmina quebra, vai o canivete inteiro para o conserto, e você fica também sem o abridor. Na cozinha de um restaurante, há uma faca que é **só faca**. Estragou? Troca-se a faca, e o resto segue.

```animacao
canivete-e-faca-cs
```

## Três donos em uma classe

```csharp trecho de Pedidos.cs
public class Pedidos
{
    public void Fechar(int id)
    {
        // 1. o financeiro pede mudanças aqui
        var preco = quilos * 7m;
        if (quilos > 10) preco *= 0.9m;

        // 2. quem cuida do banco pede mudanças aqui
        conexao.Execute("UPDATE pedidos SET total = …");

        // 3. o atendimento pede mudanças aqui
        sms.Enviar(telefone, $"Oi! Ficou em R$ {preco}");
    }
}
```

O atendimento quer trocar "Oi!" por "Olá!". Para isso, alguém abre o arquivo onde mora **a conta do preço**. E testar a conta exige banco e operadora de SMS.

## Cada um na sua

```csharp fechar.cs
var fechar = new FecharPedido(new Tabela(), new PedidosNaMemoria(), new AvisosNoConsole());
fechar.Executar(id: 7, quilos: 12m, telefone: "1111");

class Tabela   // o financeiro
{
    public decimal Preco(decimal quilos) => quilos * 7m * (quilos > 10 ? 0.9m : 1m);
}

class PedidosNaMemoria   // quem cuida dos dados
{
    readonly Dictionary<int, decimal> totais = [];
    public void GravarTotal(int id, decimal total) { totais[id] = total; Console.WriteLine($"gravado: {id} = {total:0.00}"); }
}

class AvisosNoConsole   // o atendimento
{
    public void Fechou(string telefone, decimal total) => Console.WriteLine($"para {telefone}: Olá! Ficou em R$ {total:0.00}");
}

class FecharPedido(Tabela tabela, PedidosNaMemoria pedidos, AvisosNoConsole avisos)   // só a ordem das coisas
{
    public void Executar(int id, decimal quilos, string telefone)
    {
        var total = tabela.Preco(quilos);
        pedidos.GravarTotal(id, total);
        avisos.Fechou(telefone, total);
    }
}
```

```bash
dotnet run fechar.cs
```

```text saída
gravado: 7 = 75,60
para 1111: Olá! Ficou em R$ 75,60
```

Agora a conta se testa em uma linha: `Assert.Equal(75.6m, new Tabela().Preco(12m))`. Sem banco, sem SMS.

E quem junta tudo? O `FecharPedido`. Ele também tem uma responsabilidade: **a ordem dos passos**.

## Como perceber

| Sinal | O que costuma ser |
| --- | --- |
| O nome tem "e", "Manager", "Helper", "Utils" | Ninguém achou um nome porque são várias coisas |
| Nove dependências no construtor | Vários trabalhos reunidos |
| Metade dos métodos usa metade dos campos | Duas classes morando juntas |
| Todo *pull request* mexe no mesmo arquivo | Muitos donos |

O terceiro é o mais certeiro. Pinte de uma cor os campos que cada método usa. Se surgirem duas cores que não se misturam, o corte já está desenhado.

## Não é "uma função por classe"

Um `ValidadorDeTelefone`, um `FormatadorDeTelefone` e um `ComparadorDeTelefone` são três arquivos para **um** assunto, que muda junto. Um `Telefone` com os três métodos respeita o princípio e se lê melhor.

Juntar o que muda junto, separar o que muda por motivos diferentes: a regra tem **os dois lados**.

> [!nao] Parecido não é igual
>
> O endereço de entrega e o endereço de cobrança têm os mesmos campos hoje. Se cada um muda a pedido de uma área, unir os dois "para não repetir" cria exatamente o problema. Repetição acidental é mais barata que a união errada.

> [!atencao] Cortar na hora certa
>
> Uma classe de sessenta linhas que faz duas coisinhas e nunca muda está bem. Separe quando o segundo motivo **aparecer de verdade**.
