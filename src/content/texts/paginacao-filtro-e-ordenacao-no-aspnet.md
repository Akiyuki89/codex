> [!definicao]
>
> **Paginar** é devolver a lista em pedaços. **Filtrar** é escolher quais itens entram. **Ordenar** é decidir quem vem primeiro. Os três andam juntos, e a ordem certa é: filtra, ordena e só então corta.

> [!analogia] O livro de pedidos
>
> Ninguém carrega o livro inteiro até a mesa. Há dois jeitos de continuar a leitura. "Abra na **página 40**": você precisa contar quarenta páginas, e se alguém colou uma folha nova no começo, a contagem sai errada. Ou "continue **depois do pedido 812**", marcado com uma fita: abre direto no lugar.

```animacao
livro-de-pedidos-cs
```

## Página por número

```csharp Program.cs
var app = WebApplication.Create(args);

var banco = Enumerable.Range(1, 250)
    .Select(i => new Pedido(i, i % 3 == 0 ? "pronto" : "lavando", i * 7 % 50 + 10m))
    .AsQueryable();

app.MapGet("/pedidos", (string? situacao, string ordem = "id", int pagina = 1, int porPagina = 20) =>
{
    pagina = Math.Max(pagina, 1);
    porPagina = Math.Clamp(porPagina, 1, 100);       // nunca a lista inteira

    var consulta = banco;
    if (situacao is not null) consulta = consulta.Where(p => p.Situacao == situacao);

    var total = consulta.Count();

    consulta = ordem switch                           // só o que está nesta lista
    {
        "valor"  => consulta.OrderBy(p => p.Valor).ThenBy(p => p.Id),
        "-valor" => consulta.OrderByDescending(p => p.Valor).ThenBy(p => p.Id),
        _        => consulta.OrderBy(p => p.Id),
    };

    var itens = consulta.Skip((pagina - 1) * porPagina).Take(porPagina).ToList();
    return new { itens, pagina, paginas = (total + porPagina - 1) / porPagina, total };
});

app.MapGet("/pedidos/depois", (int depois = 0, int limite = 20) =>
{
    limite = Math.Clamp(limite, 1, 100);
    var itens = banco.Where(p => p.Id > depois).OrderBy(p => p.Id).Take(limite + 1).ToList();
    var temMais = itens.Count > limite;
    if (temMais) itens.RemoveAt(limite);
    return new { itens, proximo = temMais ? itens[^1].Id : (int?)null };
});

app.Run();

record Pedido(int Id, string Situacao, decimal Valor);
```

```bash
curl -s "localhost:5000/pedidos?situacao=pronto&ordem=-valor&porPagina=2"; echo
curl -s "localhost:5000/pedidos?porPagina=999999" | grep -o '"id"' | wc -l
```

```text saída
{"itens":[{"id":57,"situacao":"pronto","valor":59},{"id":207,"situacao":"pronto","valor":59}],"pagina":1,"paginas":42,"total":83}
100
```

Pediram quase um milhão, havia 250, e vieram cem: o teto que o código impõe.

## Cursor: continue depois deste

```bash
curl -s "localhost:5000/pedidos/depois?depois=245&limite=3"; echo
curl -s "localhost:5000/pedidos/depois?depois=248&limite=3"
```

```text saída
{"itens":[{"id":246,"situacao":"pronto","valor":32},{"id":247,"situacao":"lavando","valor":39},{"id":248,"situacao":"lavando","valor":46}],"proximo":248}
{"itens":[{"id":249,"situacao":"pronto","valor":53},{"id":250,"situacao":"lavando","valor":10}],"proximo":null}
```

O `proximo` é a fita no livro. Quando ele vem nulo, acabou. O truque do `limite + 1` descobre se há mais sem contar tudo.

## Qual usar

| | Por número | Por cursor |
| --- | --- | --- |
| Pular para a página 40 | Sim | Não |
| Velocidade no fim da lista | Cai: o banco conta tudo o que pulou | Igual à do começo |
| Item novo no meio da leitura | Repete ou some um item | Não atrapalha |
| Combina com | Telas com botões de página | "Carregar mais", integrações, listas enormes |

Para ordenar por data, o cursor leva **dois** valores, a data e o id, porque datas se repetem.

## A ordem tem de ser única

`OrderBy(p => p.Valor)` sozinho deixa empates sem dono, e o mesmo pedido pode aparecer em duas páginas. Termine sempre com o id: `.ThenBy(p => p.Id)`.

> [!nao] Ordenar pelo nome que veio
>
> Montar a ordenação com o texto do cliente, colado em SQL, é uma porta para [SQL injection](/conceitos/sql-injection-e-parametros-em-csharp). O `switch` do exemplo é a proteção: o que não está na lista cai no padrão.

> [!atencao] O total custa
>
> Contar milhões de linhas a cada página pode demorar mais do que buscar a página. Muitos sites mostram só "próxima", ou "mais de 1.000 resultados". Antes de otimizar a contagem, pergunte se alguém usa o número.
