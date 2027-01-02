> [!definicao]
>
> **Versionar** é manter a forma antiga da API funcionando enquanto a nova entra em uso. É necessário quando a mudança é **incompatível**, ou seja, quando faria programas que já existem pararem.

> [!analogia] A tomada nova
>
> O Brasil trocou o padrão das tomadas. Ninguém acordou com todos os aparelhos inúteis: por anos, casas tiveram **as duas**, e adaptadores. Só depois a antiga deixou de ser vendida. Trocar a sua API de um dia para o outro é arrancar as tomadas velhas de madrugada, com a geladeira dos outros ligada nelas.

```animacao
tomada-nova-cs
```

## O que quebra e o que não quebra

| Mudança | Quebra? |
| --- | --- |
| Campo novo na resposta | Não, se os clientes ignoram o que não conhecem |
| Parâmetro novo, opcional | Não |
| Endereço novo | Não |
| Renomear ou tirar campo | **Sim** |
| Mudar tipo, de número para texto | **Sim** |
| Tornar obrigatório o que era opcional | **Sim** |
| Valor novo em um enum da resposta | Talvez: o cliente pode não esperar |

Boa parte das "versões 2" poderia ser um campo a mais. Pergunte primeiro se dá para **acrescentar**.

## Com grupos, sem pacote

Para duas versões no endereço, o [grupo de rotas](/conceitos/grupos-de-rotas-no-aspnet) já resolve:

```csharp Program.cs
var app = WebApplication.Create(args);

var v1 = app.MapGroup("/v1").AddEndpointFilter(async (c, proximo) =>
{
    c.HttpContext.Response.Headers["Sunset"] = "Thu, 01 Jul 2027 03:00:00 GMT";
    c.HttpContext.Response.Headers.Link = "</v2/pedidos>; rel=\"successor-version\"";
    return await proximo(c);
});
var v2 = app.MapGroup("/v2");

v1.MapGet("/pedidos/{id:int}", (int id) => Buscar(id).ParaV1());
v2.MapGet("/pedidos/{id:int}", (int id) => Buscar(id).ParaV2());

app.Run();

static Pedido Buscar(int id) => new(id, "Célia", "Prado", 38m);

record Pedido(int Id, string Nome, string Sobrenome, decimal Total);

static class Versoes
{
    public static object ParaV1(this Pedido p) => new { p.Id, Cliente = $"{p.Nome} {p.Sobrenome}", p.Total };
    public static object ParaV2(this Pedido p) => new { p.Id, Cliente = new { p.Nome, p.Sobrenome }, p.Total };
}
```

```bash
curl -si localhost:5000/v1/pedidos/7 | grep -iE '^(sunset|link)|\{'
echo
curl -s localhost:5000/v2/pedidos/7
```

```text saída
Sunset: Thu, 01 Jul 2027 03:00:00 GMT
Link: </v2/pedidos>; rel="successor-version"
{"id":7,"cliente":"Célia Prado","total":38}

{"id":7,"cliente":{"nome":"Célia","sobrenome":"Prado"},"total":38}
```

Repare: existe **um** `Buscar` e **um** `Pedido`. Só o formato de saída tem duas versões. Duplicar a regra de negócio por versão é o que torna tudo insustentável.

O cabeçalho `Sunset` diz a data em que a versão sai do ar, em um formato que programas entendem.

## Onde pôr a versão

| Lugar | Exemplo | Prós e contras |
| --- | --- | --- |
| Endereço | `/v2/pedidos` | Visível, fácil de testar no navegador, ruim para os puristas |
| Consulta | `/pedidos?api-version=2` | Visível, e às vezes esquecida |
| Cabeçalho | `X-Api-Version: 2` | Endereço limpo, e invisível nos testes à mão |

O endereço é o mais comum, e com razão: dá para ver nos logs quem ainda usa a antiga.

## Com o pacote Asp.Versioning

Quando há muitas versões, ou a escolha vem por cabeçalho, o pacote `Asp.Versioning.Http` cuida da leitura, anuncia as versões nos cabeçalhos da resposta e separa a documentação. O desenho continua o mesmo; o que muda é quem lê o número.

> [!nao] Versão para cada entrega
>
> `v14` depois de um ano quer dizer catorze APIs para manter. Mire em duas ao mesmo tempo, a atual e a anterior, com data marcada para desligar a velha.

> [!atencao] Saiba quem usa
>
> Antes de desligar, olhe o [log](/conceitos/logs-com-ilogger-no-aspnet) por cliente. Quase sempre sobra um sistema esquecido que faz uma chamada por noite, e ele costuma ser o da folha de pagamento.
