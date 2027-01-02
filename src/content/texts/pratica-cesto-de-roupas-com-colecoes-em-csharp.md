> [!definicao]
>
> Nesta prática você escreve **um dia da lavanderia**: as peças chegam misturadas, são conferidas, separadas, lavadas em lotes e entregues pela urgência. Cada etapa pede uma coleção diferente, e é essa escolha que se treina aqui.

> [!analogia] A segunda-feira
>
> Segunda é o pior dia. O fim de semana inteiro cai no balcão em uma montanha só. Rute não começa lavando. Primeiro ela **anota tudo**. Depois procura **etiqueta repetida**. Depois faz **montes**: brancas, coloridas, delicadas. Só então vai para a máquina, **um lote por vez**. Quem pula as etapas lava meia vermelha com lençol branco.

```animacao
segunda-feira-na-lavanderia-cs
```

## O que chega

Cada peça tem uma etiqueta, um tipo, uma cor e um dia de entrega. Em uma linha, um [record](/conceitos/record-e-record-struct-em-csharp) cria esse tipo:

```csharp
record Peca(string Etiqueta, string Tipo, string Cor, DateOnly Entrega);
```

Pense nele como uma ficha com quatro campos. Os detalhes vêm no módulo de tipos.

## Passo a passo

**As etapas e as coleções**

```fluxo
Receber tudo | List: guarda na ordem em que chegou
Procurar etiqueta repetida | HashSet: Add responde se já tinha
Separar em montes | Dictionary de List: um monte por programa
Lavar por lotes | Queue: o primeiro lote entra primeiro
Entregar | PriorityQueue: sai antes o que vence antes
```

## O programa

```csharp segunda.cs
List<Peca> chegada =
[
    new("E1", "lençol", "branco", new(2027, 1, 20)),
    new("E2", "meia", "vermelho", new(2027, 1, 18)),
    new("E3", "blusa", "seda", new(2027, 1, 19)),
    new("E4", "fronha", "branco", new(2027, 1, 20)),
    new("E2", "camisa", "azul", new(2027, 1, 22)),
    new("E5", "toalha", "azul", new(2027, 1, 17))
];

// 1. Etiquetas repetidas
HashSet<string> vistas = [];
List<Peca> aceitas = [];

foreach (Peca p in chegada)
{
    if (vistas.Add(p.Etiqueta)) aceitas.Add(p);
    else Console.WriteLine($"Etiqueta repetida: {p.Etiqueta} ({p.Tipo})");
}

// 2. Montes por programa de lavagem
Dictionary<string, List<Peca>> montes = [];

foreach (Peca p in aceitas)
{
    string programa = ProgramaPara(p);

    if (!montes.TryGetValue(programa, out List<Peca>? monte))
    {
        monte = [];
        montes[programa] = monte;
    }

    monte.Add(p);
}

foreach ((string programa, List<Peca> monte) in montes)
{
    Console.WriteLine($"{programa}: {string.Join(", ", monte.Select(p => p.Tipo))}");
}

// 3. Lotes na fila da máquina
Queue<List<Peca>> maquina = new(montes.Values);
PriorityQueue<Peca, DateOnly> entregas = new();
int lote = 0;

while (maquina.TryDequeue(out List<Peca>? roupas))
{
    lote++;
    Console.WriteLine($"Lote {lote}: {roupas.Count} peça(s) lavada(s)");
    foreach (Peca p in roupas) entregas.Enqueue(p, p.Entrega);
}

// 4. Entrega pela data
int entregues = 0;

while (entregas.TryDequeue(out Peca? p, out DateOnly dia))
{
    entregues++;
    Console.WriteLine($"{dia:dd/MM}: {p.Tipo}");
}

Console.WriteLine($"Conferência: {aceitas.Count} aceitas, {entregues} entregues");

static string ProgramaPara(Peca p) => p.Cor switch
{
    "branco" => "água quente",
    "seda" => "à mão",
    _ => "água fria"
};

record Peca(string Etiqueta, string Tipo, string Cor, DateOnly Entrega);
```

```bash
dotnet run segunda.cs
```

```text saída
Etiqueta repetida: E2 (camisa)
água quente: lençol, fronha
água fria: meia, toalha
à mão: blusa
Lote 1: 2 peça(s) lavada(s)
Lote 2: 2 peça(s) lavada(s)
Lote 3: 1 peça(s) lavada(s)
17/01: toalha
18/01: meia
19/01: blusa
20/01: lençol
20/01: fronha
Conferência: 5 aceitas, 5 entregues
```

## Ler com calma

O trecho mais importante é o do **dicionário de listas**:

```csharp
if (!montes.TryGetValue(programa, out List<Peca>? monte))
{
    monte = [];
    montes[programa] = monte;
}

monte.Add(p);
```

Em português: "existe um monte para este programa? Se não, comece um vazio e guarde. De todo jeito, ponha a peça nele". Esse desenho aparece em todo sistema.

E o `monte.Add(p)` altera o monte que está **dentro** do dicionário, porque listas são [passadas pela chave](/conceitos/tipos-por-valor-e-por-referencia-em-csharp).

Três escolhas que valem uma pausa:

| Escolha | Por quê |
| --- | --- |
| `vistas.Add(...)` no `if` | Pergunta e grava em um passo |
| `aceitas` separada de `chegada` | A lista original fica intacta, para conferir depois |
| A conferência no fim | Se um dia uma peça sumir, o programa conta |

Cinco aceitas e cinco entregues. A repetida, E2, ficou de fora com um aviso, para alguém olhar a etiqueta. O programa não decide sozinho de quem é a camisa.

## Para você fazer

1. Limite cada lote a **duas peças**. Dica: `monte.Chunk(2)` corta uma lista em pedaços.
2. Mostre quantas peças de **cada tipo** chegaram, com um dicionário de contagem.
3. Ponha uma `Stack` com as últimas ações e um comando "desfazer".
4. Troque o dicionário de listas por `aceitas.GroupBy(ProgramaPara)`. Quantas linhas sumiram?

O que vem depois no curso são as [classes e objetos](/conceitos/classes-e-objetos-em-csharp). Com elas, `Peca` e `Maquina` passam a ter também **comportamento**, e não só dados.

> [!atencao] Usar a posição como se fosse a etiqueta
>
> É tentador guardar "a peça 3" pela posição na lista. Assim que alguém remover a peça 1, a 3 vira 2, e você entrega a roupa errada. Posição muda. **Etiqueta** não muda. Para identificar algo, use sempre um código próprio.
