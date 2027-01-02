> [!definicao]
>
> O .NET, o ASP.NET Core, o EF Core e a maioria das bibliotecas que você usa são **abertos**: qualquer pessoa lê, aponta um defeito e propõe um conserto. Ler esse código ensina como gente muito experiente escreve. Contribuir ensina a trabalhar com ela.

> [!analogia] A oficina de portas abertas
>
> Na rua há uma oficina com a porta sempre aberta. Você pode **olhar** o mestre trabalhar, o dia inteiro. Um dia, avisa que o parafuso da placa está solto. Depois, conserta a placa. Ninguém chega, no primeiro dia, querendo **trocar o motor**.

```animacao
oficina-aberta-cs
```

## Ler com uma pergunta

"Como o `List<T>` cresce?" é uma boa pergunta. "Vou ler o .NET" não é.

| Onde | Serve para |
| --- | --- |
| **source.dot.net** | Procurar uma classe, e pular entre as chamadas |
| `github.com/dotnet/runtime` | C#, coleções, `Task`, JSON |
| `github.com/dotnet/aspnetcore` | Kestrel, rotas, SignalR, Blazor |
| `github.com/dotnet/efcore` | EF Core |
| F12 no editor | Entra no código da biblioteca, com **Source Link** |

Vamos conferir a resposta da lista, sem acreditar em ninguém:

```csharp crescer.cs
var lista = new List<int>();
var anterior = -1;
for (var i = 0; i < 100; i++)
{
    lista.Add(i);
    if (lista.Capacity != anterior) Console.Write($"{anterior = lista.Capacity} ");
}
Console.WriteLine();
```

O resultado:

```text saída
4 8 16 32 64 128 
```

Começa com quatro lugares e **dobra**. Agora abra `List.cs`, procure por `Grow`, e veja a linha que faz isso. Você acabou de ler o .NET.

## Cinco lugares bons para começar

- `System.Linq`, o método `Where`: curto, e cheio de ideias.
- `List<T>` e `Dictionary<TKey, TValue>`.
- `Microsoft.Extensions.DependencyInjection`: o container que você usa todo dia.
- Os middlewares do ASP.NET, cada um em poucas telas.
- Uma biblioteca pequena de que você gosta, como a Polly.

## A primeira contribuição

**Com calma**

```fluxo
Use a biblioteca -> Ache algo errado ou confuso -> Procure se já avisaram -> Abra uma issue -> Combine a solução -> Pull request
```

Boas primeiras: uma frase errada na documentação, um exemplo que não compila, um teste para um caso que falta. Nos repositórios, procure pelas etiquetas **good first issue** e **help wanted**.

## Um relato que ajuda

| Ruim | Bom |
| --- | --- |
| "Não funciona" | "Com a versão 12.2, `X` devolve nulo quando a lista está vazia" |
| Uma foto da tela | O texto do erro |
| O projeto inteiro da empresa | **Dez linhas** que mostram o defeito |

Com os arquivos únicos do .NET 10, as dez linhas cabem em **um arquivo** que qualquer pessoa roda. Muitas vezes, ao reduzir, você descobre que o erro era seu. Também vale.

## O pull request

- **Uma** mudança por vez.
- Siga o estilo da casa, mesmo sem gostar.
- Traga um teste que falhava antes.
- Leia o `CONTRIBUTING.md`. Alguns projetos pedem a assinatura de um acordo, o CLA.
- Recebeu dez comentários? É atenção, e de graça. Responda com calma.

Quem mantém faz isso, muitas vezes, **à noite e sem receber**. Duas semanas de silêncio não são desprezo. Um lembrete educado resolve.

## Outros jeitos de ajudar

Responder dúvidas, traduzir, escrever sobre o que aprendeu, testar uma versão prévia e contar o que quebrou. E **pagar**: se a sua empresa vive de uma biblioteca, sugira apoiar. Várias do mundo .NET passaram a cobrar porque ninguém ajudava.

> [!nao] A licença importa
>
> "Aberto" não quer dizer "sem regras". MIT e Apache são livres para uso comercial. Outras pedem que você abra o seu código, ou cobram de empresas maiores. Leia o arquivo `LICENSE` antes de adotar.

> [!atencao] Segredo no fork
>
> Antes do primeiro envio, olhe o que está indo: `git diff`. Endereço interno, nome de cliente e chave de teste vão para a internet, e **ficam no histórico** mesmo depois de apagados.
