> [!definicao]
>
> **Roteamento** é a escolha de qual código atende um pedido, olhando o verbo e o caminho. Cada combinação é uma **rota**, e o código do fim dela se chama **endpoint**.

> [!analogia] As gavetas etiquetadas
>
> Atrás do balcão há uma parede de gavetas. Uma diz "pedidos, só olhar". Outra, "pedidos, criar". Outra, "pedido número ___", com um espaço em branco para o número. O papel do cliente vai parar na gaveta cuja etiqueta **combina melhor**. Se nenhuma combina, ele volta com um "não achei".

```animacao
gavetas-etiquetadas-cs
```

## Buracos no endereço

```csharp Program.cs
var app = WebApplication.Create(args);

app.MapGet("/pedidos/{id:int}", (int id) => $"pedido número {id}");
app.MapGet("/pedidos/atrasados", () => "lista de atrasados");
app.MapGet("/pedidos/{codigo}", (string codigo) => $"pedido de código {codigo}");
app.MapGet("/fotos/{**arquivo}", (string arquivo) => $"arquivo: {arquivo}");
app.MapGet("/relatorio/{ano:int:min(2020)}/{mes:int:range(1,12)?}",
    (int ano, int? mes) => mes is null ? $"ano {ano}" : $"mês {mes} de {ano}");

app.Run();
```

```bash
for rota in pedidos/7 pedidos/atrasados pedidos/AB-12 fotos/2027/janeiro/camisa.png \
            relatorio/2026 relatorio/2026/12 relatorio/2026/13; do
  printf '%-32s ' "/$rota"
  curl -s -w " [%{http_code}]\n" "localhost:5000/$rota"
done
```

```text saída
/pedidos/7                       pedido número 7 [200]
/pedidos/atrasados               lista de atrasados [200]
/pedidos/AB-12                   pedido de código AB-12 [200]
/fotos/2027/janeiro/camisa.png   arquivo: 2027/janeiro/camisa.png [200]
/relatorio/2026                  ano 2026 [200]
/relatorio/2026/12               mês 12 de 2026 [200]
/relatorio/2026/13                [404]
```

O que cada pedaço quer dizer:

| Escrita | Combina com |
| --- | --- |
| `{id}` | Um pedaço qualquer |
| `{id:int}` | Só número inteiro |
| `{mes?}` | O pedaço pode faltar |
| `{mes=1}` | Se faltar, vale 1 |
| `{**arquivo}` | Todo o resto, com barras e tudo |

## Restrições úteis

| Restrição | Aceita |
| --- | --- |
| `:int`, `:long`, `:guid`, `:bool` | O tipo |
| `:min(1)`, `:max(9)`, `:range(1,12)` | Números na faixa |
| `:length(8)`, `:minlength(3)` | Textos do tamanho |
| `:alpha` | Só letras |
| `:datetime` | Uma data |

Uma restrição que não combina dá **404**, como se a gaveta não existisse. Por isso, não use restrição para validar o que a pessoa digitou. Lá se devolve 400, com uma explicação.

## Quem ganha quando duas combinam

`/pedidos/atrasados` combina com `atrasados` e também com `{codigo}`. O ASP.NET escolhe **a mais específica**:

1. Texto fixo (`atrasados`).
2. Buraco com restrição (`{id:int}`).
3. Buraco livre (`{codigo}`).
4. Pega-tudo (`{**arquivo}`).

A ordem das linhas no código **não importa**, ao contrário dos middlewares. Se duas empatarem de verdade, o pedido falha com `AmbiguousMatchException`.

## Dar nome e montar o endereço

Escrever o endereço à mão em vários lugares é pedir para um deles ficar velho. Dê nome à rota e deixe o ASP.NET montar:

```csharp trecho
app.MapGet("/pedidos/{id:int}", (int id) => …).WithName("VerPedido");

app.MapPost("/pedidos", () =>
    Results.CreatedAtRoute("VerPedido", new { id = 8 }));
```

Se um dia o caminho mudar para `/v2/pedidos`, o cabeçalho `Location` muda junto.

> [!nao] 405 no lugar de 404
>
> `405 Method Not Allowed` quer dizer que o endereço existe, mas não com aquele verbo. Quase sempre é um `POST` em uma rota que só tem `GET`.

> [!atencao] Maiúsculas
>
> `/Pedidos` e `/pedidos` chegam ao mesmo lugar: o roteamento não diferencia. Mesmo assim, escolha **minúsculas com hífen** e mantenha. Caches e relatórios de acesso costumam diferenciar.
