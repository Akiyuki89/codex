> [!definicao]
>
> São **dois jeitos de escrever endpoints** sobre o mesmo ASP.NET Core. Roteamento, login, injeção de dependência e middlewares são iguais. A diferença está em como o código se organiza e em alguns recursos.

> [!analogia] Barraca e restaurante
>
> A barraca de pastel abre em dez minutos: um balcão, um fogão, três pessoas que fazem tudo. O restaurante tem recepção, garçom, cardápio, uniforme. A comida pode ser boa nos dois. Erro é montar um salão para vender pastel, ou tentar servir um casamento na barraca.

```animacao
barraca-e-restaurante-cs
```

## O mesmo endereço, nos dois jeitos

```csharp minimal
pedidos.MapGet("/{id:int}", async Task<Results<Ok<PedidoDto>, NotFound>>
    (int id, Consultas consultas, CancellationToken cancelar) =>
    await consultas.AcharAsync(id, cancelar) is { } p
        ? TypedResults.Ok(p)
        : TypedResults.NotFound());
```

Com controller, a mesma ação fica assim:

```csharp controller
[HttpGet("{id:int}")]
public async Task<ActionResult<PedidoDto>> Ver(int id, CancellationToken cancelar) =>
    await consultas.AcharAsync(id, cancelar) is { } p ? p : NotFound();
```

## Lado a lado

| | Minimal APIs | Controllers |
| --- | --- | --- |
| Organização | Você escolhe | Classe por assunto, já combinado |
| Dependências | Só as que aquela função usa | Todas no construtor, usadas ou não |
| Validação | `AddValidation`, desde o .NET 10 | Automática com `[ApiController]` |
| Negociação de conteúdo | Não | Sim |
| Formulários complexos | Limitado | Completo |
| Páginas HTML com views | Não | Sim, com MVC |
| Native AOT | Sim | Não |
| Documentação OpenAPI | Sim | Sim |
| Onde você vai encontrar | Projetos novos | Quase todo sistema que já existe |

A Microsoft recomenda minimal APIs para projetos novos. Os controllers continuam com suporte e novidades.

## Decidir

```ramos
Qual eu uso?
O projeto já usa controllers -> Continue com controllers
Vou gerar páginas com views -> Controllers, com MVC
Preciso de XML e CSV no mesmo endereço -> Controllers
Quero Native AOT -> Minimal APIs
Projeto novo, só API -> Minimal APIs
```

## Juntos

Nada impede os dois no mesmo programa. É assim que se migra aos poucos, um assunto de cada vez:

```csharp trecho
builder.Services.AddControllers();

app.MapControllers();  // os antigos
app.MapPedidos();      // os novos
```

Cuide para que login, erros e JSON estejam configurados **nos dois**. São opções separadas.

> [!nao] "Minimal é para coisa pequena"
>
> O nome confunde. Há sistemas enormes com minimal APIs. O que falta nelas é a organização pronta: a equipe precisa combinar a própria, como em [organizar endpoints em arquivos](/conceitos/organizar-endpoints-em-arquivos-no-aspnet).

> [!atencao] A regra não pode saber a diferença
>
> Se trocar de um para outro obriga a mexer no cálculo de preço, o problema não é o modelo. A regra está morando no lugar errado.
