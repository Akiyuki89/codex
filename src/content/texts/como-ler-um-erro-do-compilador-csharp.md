> [!definicao]
>
> Quando o compilador não entende uma linha, ele para e escreve um **erro**. Parece bronca, mas é um endereço: diz o arquivo, a linha, a coluna, um **código** que começa com `CS` e uma frase em inglês com o motivo.

> [!analogia] O bilhete da costureira
>
> A costureira devolve um casaco com um bilhete de alfinete: "**Casaco azul, manga esquerda, terceiro botão: falta a linha**". Ela não está zangada. Ela disse **qual peça**, **onde olhar** e **o que há de errado**. Quem lê o bilhete vai direto ao botão. Quem se assusta vira o casaco do avesso por meia hora.

```animacao
bilhete-de-alfinete-cs
```

## As cinco partes

```csharp pedido.cs
int camisas = 4;
Console.WriteLine(camisa);
```

```bash
dotnet run pedido.cs
```

```text saída
pedido.cs(2,19): error CS0103: The name 'camisa' does not exist in the current context
```

| Parte | Aqui | Diz |
| --- | --- | --- |
| Arquivo | `pedido.cs` | Qual peça |
| Posição | `(2,19)` | Linha 2, coluna 19 |
| Gravidade | `error` | Não dá para continuar |
| Código | `CS0103` | O número do problema, bom de pesquisar |
| Mensagem | `The name 'camisa' does not exist…` | O nome `camisa` não existe aqui |

A variável se chama `camisas`, e a linha 2 pediu `camisa`. Um `s` resolve.

## O compilador aponta onde tropeçou

Às vezes o engano está **um pouco antes** do lugar apontado. Aqui falta o ponto e vírgula da primeira linha:

```csharp falta.cs
int pecas = 3
int camisas = 2;
```

```bash
dotnet run falta.cs
```

```text saída
falta.cs(1,14): error CS1003: Syntax error, ',' expected
```

Ele leu `int pecas = 3`, esperava a ordem acabar e deu de cara com outra coisa. Regra prática: se a linha apontada parece certa, olhe o **fim da linha de cima**.

## Comece sempre pelo primeiro

Um engano pequeno pode gerar vários recados. Aqui só falta fechar uma chave:

```csharp chave.cs
if (true)
{
    Console.WriteLine("Lavando");

Console.WriteLine("Fim");
```

```bash
dotnet run chave.cs
```

```text saída
chave.cs(5,26): error CS1513: } expected
```

`} expected` quer dizer "eu esperava um `}`". Ele só percebeu no fim do arquivo, porque até ali a chave ainda podia aparecer.

**A rotina do conserto**

```fluxo
Vá ao primeiro erro | Ignore os outros por enquanto
Olhe a linha e a de cima | Muitas vezes salta aos olhos
Conserte uma coisa só | Duas de uma vez confundem
Rode de novo | A lista costuma encolher sozinha
```

## Erro e aviso

Um **warning** não impede de rodar. Ele diz: "funciona, mas olhe isto":

```csharp aviso.cs
int cabides = 10;
Console.WriteLine("Loja aberta");
```

```bash
dotnet run aviso.cs
```

```text saída
aviso.cs(1,5): warning CS0219: The variable 'cabides' is assigned but its value is never used
Loja aberta
```

O aviso conta que `cabides` recebeu um valor e nunca foi usado. Pode ser sobra, pode ser esquecimento.

Os avisos só aparecem quando o arquivo é **traduzido**. Se você rodar de novo sem mudar nada, eles somem da tela, e o problema continua lá.

## Os que você mais vai ver

| Código | Em português | Causa comum |
| --- | --- | --- |
| CS0103 | Esse nome não existe aqui | Erro de digitação, maiúscula trocada |
| CS1002, CS1003 | Esperava `;` ou `,` | Linha sem fim |
| CS1513 | Esperava `}` | Chave aberta e não fechada |
| CS0029 | Não converto um tipo no outro | Texto no lugar de número |
| CS0165 | Variável sem valor | Usou antes de preencher |
| CS0246 | Não achei esse tipo | Falta um `using` ou um pacote |
| CS1061 | Esse objeto não tem isso | Método com nome errado |
| CS8602 | Isso pode estar vazio | Falta conferir `null` |

A lista comentada está em [erros comuns do compilador e do ASP.NET Core](/conceitos/erros-comuns-do-compilador-e-do-aspnet).

## Erro com o programa rodando

Há problemas que o compilador não tem como prever. Eles estouram durante o uso e se chamam **exceções**:

```csharp cabides.cs
int[] cabides = [10, 20, 30];
Console.WriteLine(cabides[3]);
```

```bash
dotnet run cabides.cs
```

```text saída
Unhandled exception. System.IndexOutOfRangeException: Index was outside the bounds of the array.
   at Program.<Main>$(String[] args) in cabides.cs:line 2
```

A leitura é parecida: primeiro o nome do problema, depois a frase e, embaixo, **onde** foi. *Index was outside the bounds* diz que o índice saiu dos limites. São três itens, nas posições 0, 1 e 2. A posição 3 não existe.

> [!nao] Quero as mensagens em português
>
> Defina a variável de ambiente `DOTNET_CLI_UI_LANGUAGE` como `pt-BR`. Mesmo assim, vale acostumar com o inglês: a resposta que você procura na internet quase sempre está escrita nele.

> [!atencao] Mudar linhas até o erro sumir
>
> Trocar coisas ao acaso às vezes cala o compilador e deixa um defeito pior, que só aparece com o cliente na frente. Se não entendeu a mensagem, pesquise o código `CS` e leia antes de mexer.
