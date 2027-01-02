> [!definicao]
>
> Entrevistas técnicas repetem **as mesmas vinte perguntas**. Aqui estão, com uma resposta que cabe em trinta segundos e o que a pessoa do outro lado está tentando descobrir. Use para achar os seus buracos, e não para decorar.

> [!analogia] O teste do cozinheiro
>
> O dono pede um **ovo frito**. Não é pelo ovo. Ele olha se você aquece a frigideira, se limpa a bancada, se prova. Quem decorou a receita de cabeça e não sabe por que a manteiga queima se entrega na segunda pergunta.

```animacao
teste-do-ovo-cs
```

## A linguagem

**Qual a diferença entre `class` e `struct`?**
Uma variável de classe guarda o **endereço** do objeto; a de struct guarda o **próprio valor**, e é copiada. Use struct para coisas pequenas que não mudam, como um ponto ou um dinheiro.

**E o `record`?**
Dois records com os mesmos dados são iguais, e o `with` cria uma cópia alterada. Ótimo para dados que viajam.

**O que o `await` faz?**
Devolve a thread enquanto espera, e continua dali quando ficar pronto. **Não** cria uma thread. O seguimento costuma ser: "e se eu usar `.Result`?" Prende a thread, e com muita gente a API para.

**O que esta linha imprime?**

```csharp pegadinhas.cs
#:property PublishAot=false
var numeros = new List<int> { 1, 2, 3 };
var pares = numeros.Where(n => n % 2 == 0);      // ainda não rodou
numeros.Add(4);
Console.WriteLine($"1) {string.Join(",", pares)}");

var a = new Ponto(1, 2); var b = a; b.X = 9;     // struct: b é uma cópia
Console.WriteLine($"2) {a.X}");

Console.WriteLine($"3) {new Pessoa("Ana") == new Pessoa("Ana")}");
Console.WriteLine($"4) {0.1 + 0.2 == 0.3} e {0.1m + 0.2m == 0.3m}");

string? nome = null;
Console.WriteLine($"5) {nome?.Length ?? -1}");

var acoes = new List<Action>();
for (var i = 0; i < 3; i++) acoes.Add(() => Console.Write($"{i} "));
Console.Write("6) "); foreach (var f in acoes) f();
Console.WriteLine();

struct Ponto(int x, int y) { public int X = x, Y = y; }
record Pessoa(string Nome);
```

O resultado:

```text saída
1) 2,4
2) 1
3) True
4) False e True
5) -1
6) 3 3 3 
```

Explique cada uma em voz alta. Na **1**, o `Where` só roda quando alguém lê. Na **6**, as três funções dividem o **mesmo** `i`, que terminou em 3. Com `foreach`, cada volta tem o seu.

## ASP.NET Core

**O que é injeção de dependência?**
A classe **recebe** o que precisa pelo construtor, em vez de criar. Dá para trocar por uma falsa no teste.

**`Singleton`, `Scoped`, `Transient`?**
Um para todo o programa, um por pedido, um a cada vez que pedem. A armadilha: um singleton que recebe um scoped o **segura** para sempre.

**O que é middleware, e a ordem importa?**
Uma fila de peças por onde o pedido passa, na ida e na volta. Importa: autenticação antes de autorização, e o tratamento de erros no começo.

**401 ou 403?**
401: não sei quem você é. 403: sei, e você não pode.

**Como guardar senha?**
Com um **hash lento**, com sal: o do ASP.NET Identity, ou Argon2. Nunca cifrada, nunca em texto.

## Banco

**`IQueryable` ou `IEnumerable`?**
O primeiro ainda está **montando o SQL**. O segundo já trouxe, e filtra na memória. Um `.ToList()` cedo demais traz a tabela inteira.

**O que é N+1?**
Uma consulta para a lista e mais uma para cada item. Cura: `Include`, ou `Select` com só o necessário.

**Para que serve um índice, e qual o custo?**
Achar sem ler tudo. Custa espaço, e deixa a gravação mais lenta.

**Duas pessoas editam o mesmo pedido. E aí?**
Um campo de versão: a segunda gravação é recusada, e a pessoa decide.

## Situações

**"A API está lenta. O que você faz?"**
Querem um **método**: qual rota, desde quando, o que mudou, medir, olhar o rastro, atacar o maior pedaço, medir de novo. Quem responde "ponho cache" na primeira frase perde ponto.

**"Conte de um erro seu."**
Um de verdade, o que você fez na hora, e **o que mudou depois** para não repetir.

**"Precisamos de microsserviços?"**
Quase sempre, "depende de quantas equipes". Mostre que sabe o preço.

## O exercício ao vivo

Fale enquanto pensa. Comece perguntando: "a lista pode vir vazia?" Faça primeiro o que **funciona**, diga onde é ruim, e melhore se der tempo. Travar calado por dez minutos é o que mais derruba, mesmo gente boa.

## As suas perguntas

Como é a revisão de código? Quem é chamado quando cai à noite? O que a pessoa desta vaga vai fazer **no primeiro mês**? As respostas dizem mais sobre a empresa que o site.

> [!nao] Um não, sem drama
>
> Peça retorno, anote a pergunta que derrubou, e estude **aquela**. Cada entrevista paga a próxima. A maioria das pessoas que hoje trabalha com isso ouviu vários.

> [!atencao] Decorar se percebe
>
> Uma resposta perfeita, seguida de silêncio no "e por quê?", vale menos que uma resposta simples com um exemplo do seu projeto.
