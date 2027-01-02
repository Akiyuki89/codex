> [!definicao]
>
> Escolher a coleção é escolher **qual pergunta** vai ser rápida. Nenhuma é a melhor em tudo. Cada uma deixa uma coisa imediata e cobra por outra.

> [!analogia] Arrumar um armário
>
> Camisa vai no **cabide**: vê-se todas e pega-se a do meio. Meia vai na **gaveta**: joga-se dentro, sem ordem. Sapato vai na **sapateira** com etiqueta: pede-se pelo nome. Dá para guardar sapato no cabide? Dá, com barbante. Funciona, e toda manhã você vai pagar por isso.

```animacao
armario-cada-coisa-no-lugar-cs
```

## As três perguntas

```ramos
Como eu vou procurar?
Pela posição, ou percorrendo tudo -> List
Por uma chave, como código ou CPF -> Dictionary
Só quero saber se está ou não -> HashSet
Não procuro: só tiro o próximo -> Queue, Stack ou PriorityQueue
```

Essa primeira pergunta resolve quase tudo. As outras duas são o desempate:

```ramos
A ordem importa?
Não -> Fique com a escolha de cima
Sim, a ordem da chave, o tempo todo -> SortedDictionary ou SortedSet
Sim, a ordem de chegada -> List ou OrderedDictionary
```

```ramos
Quem mexe nela?
Um método só -> A coleção comum
Ninguém depois de pronta -> Frozen ou Immutable
Várias threads escrevendo -> Concurrent, ou Channel
```

## A tabela de custos

"Imediato" não depende do tamanho. "Um por um" cresce junto com a coleção.

| Coleção | Ler por posição | Achar por valor ou chave | Pôr no fim | Tirar |
| --- | --- | --- | --- | --- |
| Array | Imediato | Um por um | Não dá | Não dá |
| `List` | Imediato | Um por um | Imediato | Empurra os de trás |
| `Dictionary` | Não tem | **Imediato** | Imediato | Imediato |
| `HashSet` | Não tem | **Imediato** | Imediato | Imediato |
| `SortedDictionary` | Não tem | Rápido | Rápido | Rápido |
| `Queue`, `Stack` | Não tem | Um por um | Imediato | Imediato |
| `LinkedList` | Não tem | Um por um | Imediato | Imediato, com o nó |

Nos livros, "imediato" se escreve O(1), "um por um" é O(n), e "rápido" é O(log n).

## O peso da escolha errada

Vamos cruzar duas listas de 20 mil códigos: quais pedidos da primeira estão pagos na segunda?

```csharp cruzar.cs
using System.Diagnostics;

List<int> pedidos = Enumerable.Range(0, 20_000).ToList();
List<int> pagos = Enumerable.Range(10_000, 20_000).ToList();

var relogio = Stopwatch.StartNew();
int comLista = pedidos.Count(p => pagos.Contains(p));
double tempoLista = relogio.Elapsed.TotalMilliseconds;

relogio.Restart();
HashSet<int> conjunto = [.. pagos];
int comConjunto = pedidos.Count(p => conjunto.Contains(p));
double tempoConjunto = relogio.Elapsed.TotalMilliseconds;

Console.WriteLine($"{comLista} e {comConjunto} pagos");
Console.WriteLine($"List:    {tempoLista,7:N1} ms");
Console.WriteLine($"HashSet: {tempoConjunto,7:N1} ms");
```

```bash
dotnet run cruzar.cs
```

```text saída
10000 e 10000 pagos
List:       27,1 ms
HashSet:     1,1 ms
```

A resposta é a mesma, e o tempo não. E a segunda medida já inclui o trabalho de **montar** o conjunto. Na sua máquina os números mudam, e quanto maiores as listas, maior a distância.

A causa é um laço escondido: `Contains` em uma lista percorre a lista, dentro de outro laço que percorre a primeira. Sempre que vir `lista.Contains` dentro de um laço, desconfie.

## Nem sempre vale trocar

Com poucos itens, a `List` ganha de todas, por ser mais compacta. Até algumas dezenas, a diferença não aparece. Escolha pela **clareza** e troque quando a quantidade crescer ou o relógio mandar.

## Casos do dia a dia

| Situação | Coleção |
| --- | --- |
| Itens de um pedido | `List<Item>` |
| Cliente pelo CPF | `Dictionary<string, Cliente>` |
| Quantas peças de cada tipo | `Dictionary<string, int>` |
| Pedidos de cada cliente | `Dictionary<string, List<Pedido>>` |
| E-mails já enviados | `HashSet<string>` |
| Trabalhos à espera | `Queue<Trabalho>` ou `Channel<Trabalho>` |
| Tabela de preços fixa | `FrozenDictionary<string, decimal>` |
| Dias da semana | Array |
| Entregas pelo prazo mais próximo | `PriorityQueue<Pedido, DateOnly>` |

O quarto caso é um dicionário **de listas**, muito útil para agrupar. O LINQ faz isso com [GroupBy](/conceitos/groupby-join-e-zip-em-csharp).

> [!nao] Duas coleções para os mesmos itens
>
> Se você precisa da ordem **e** de achar pelo código, pode ter as duas: uma `List` e um `Dictionary` apontando para os mesmos objetos. Custa pouca memória, porque só a chave do armário se repete. Em troca, é preciso manter as duas em dia.

> [!atencao] Otimizar antes de ter problema
>
> Gastar uma tarde escolhendo entre `SortedList` e `SortedDictionary` para trinta itens é desperdício. Escreva com `List` e `Dictionary`, que resolvem a grande maioria dos casos, e meça se algo ficar lento.
