> [!definicao]
>
> Uma **coleção** é uma variável que guarda **vários valores**. Python tem quatro que você verá todo dia: lista, tupla, set e dicionário. A maior armadilha é saber quando dois nomes falam da **mesma** coleção.

> [!analogia] O quadro da sala de aula
>
> Dois alunos olham para o **mesmo quadro branco**. Se um apaga uma palavra, ela some para o outro também. Se um deles tirou uma **foto** do quadro antes, a foto continua igual. Em Python, dar outro nome é olhar para o mesmo quadro. Copiar é tirar a foto.

```animacao
quadro-ou-foto-ml
```

## O mínimo para ler Python

Python não usa chaves para marcar blocos. Quem marca é o **recuo**: o que está mais para a direita pertence à linha de cima, que termina em dois-pontos. Não se declara o tipo da variável, e `#` começa um comentário.

```py
espera = 340                       # um número
if espera > 300:
    print(f"lenta: {espera} ms")   # o f antes das aspas permite usar { } no texto
```

```text
lenta: 340 ms
```

## Mutabilidade, cópia e referência

Uma variável em Python é um **nome** preso a um objeto. O objeto fica na memória, e o nome é uma etiqueta. Isso se chama **referência**.

```py
notas = [7, 8, 9]
apelido = notas          # outro nome para a MESMA lista
foto = notas.copy()      # uma lista nova

notas.append(10)
print("apelido:", apelido)
print("foto:   ", foto)
print("mesmo objeto?", apelido is notas, foto is notas)
```

```text
apelido: [7, 8, 9, 10]
foto:    [7, 8, 9]
mesmo objeto? True False
```

Um objeto **mutável** pode ser alterado por dentro: listas, dicionários e sets. Um **imutável** não pode: números, textos e tuplas. O problema do apelido só aparece com os mutáveis.

Há uma pegadinha a mais. O `.copy()` copia só a **primeira camada**:

```py
import copy

lote = [[1, 2], [3, 4]]
rasa = lote.copy()             # lista nova, com as MESMAS listas dentro
funda = copy.deepcopy(lote)    # copia tudo, camada por camada

lote[0][0] = 99
print("rasa: ", rasa)
print("funda:", funda)
```

```text
rasa:  [[99, 2], [3, 4]]
funda: [[1, 2], [3, 4]]
```

Em ML, isso causa um erro silencioso: alguém “limpa” os dados dentro de uma função e altera, sem querer, os dados originais. Se a função vai modificar, ela deve copiar antes.

## Listas, tuplas, sets e dicionários

| Coleção | Escreve-se | Tem ordem? | Muda? | Use para |
| --- | --- | --- | --- | --- |
| Lista | `[3, 1, 3]` | Sim | Sim | Uma sequência de exemplos |
| Tupla | `(28, 28)` | Sim | Não | Poucos valores fixos, como altura e largura |
| Set | `{"a", "b"}` | Não | Sim | Valores sem repetição |
| Dicionário | `{"lr": 0.1}` | Sim, a de chegada | Sim | Achar um valor pelo nome |

```py
clientes = ["acme", "beta", "acme", "zeta"]
unicos = set(clientes)
print(len(clientes), "registros,", len(unicos), "clientes")
print("beta está?", "beta" in unicos)

config = {"passo": 0.1, "voltas": 30}
print(config["passo"], config.get("lote", 32))   # get aceita um valor reserva
```

```text
4 registros, 3 clientes
beta está? True
0.1 32
```

Perguntar “está aí?” num set ou num dicionário é quase instantâneo, qualquer que seja o tamanho. Numa lista, Python olha item por item. Com um milhão de itens, a diferença aparece.

Para pegar pedaços, use **fatias**: `lista[0:3]` pega do 0 até **antes** do 3, `lista[-1]` pega o último, e a contagem começa em zero.

## Comprehensions e desempacotamento

Uma **comprehension** monta uma coleção em uma linha. Leia de trás para a frente: “para cada `e` em `esperas`, se passar no filtro, guarde isto”.

```py
esperas = [80, 950, 70, 1200]

segundos = [e / 1000 for e in esperas]
lentas = [e for e in esperas if e > 500]
por_nome = {f"pedido{i}": e for i, e in enumerate(esperas)}
print(segundos)
print(lentas)
print(por_nome)
```

```text
[0.08, 0.95, 0.07, 1.2]
[950, 1200]
{'pedido0': 80, 'pedido1': 950, 'pedido2': 70, 'pedido3': 1200}
```

O `enumerate` entrega a posição junto com o valor.

**Desempacotar** é abrir a coleção e dar nome aos pedaços:

```py
altura, largura = (28, 32)
primeiro, *resto = [10, 20, 30]
print(altura, largura, "|", primeiro, resto)

for nome, espera in zip(["login", "busca"], [80, 950]):
    print(nome, espera)
```

```text
28 32 | 10 [20, 30]
login 80
busca 950
```

O asterisco junta “o que sobrar”. E o `zip` anda por duas listas em par, do jeito que se juntam atributos e respostas.

> [!nao] Lista como valor padrão de função
>
> Em `def f(x, itens=[])`, a lista é criada **uma vez só** e reaproveitada em toda chamada. Os itens de uma chamada aparecem na outra. Use `itens=None` e crie a lista dentro da função.

> [!atencao] O pandas e o NumPy têm regras próprias
>
> Uma fatia de lista é sempre uma cópia. Uma fatia de um array do [NumPy](/conceitos/arrays-no-numpy) costuma ser uma **janela** para os mesmos dados. A mesma escrita, `x[0:3]`, dá resultados diferentes conforme quem guarda.
