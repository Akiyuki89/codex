> [!definicao]
>
> O **fluxo** é a ordem em que as coisas acontecem. Quatro peças organizam isso em Python: a **função** empacota um trabalho, o **gerador** entrega aos poucos, o **context manager** abre e fecha, e a **exceção** avisa que algo deu errado.

> [!analogia] A esteira de sushi
>
> No bufê, a cozinha faz **tudo** antes, e a mesa precisa ser enorme. Na esteira, o cozinheiro faz **um prato**, a esteira traz, você come, e só então vem o próximo. A mesa pode ser pequena, mesmo que passem mil pratos na noite. Um gerador é a esteira.

```animacao
esteira-de-sushi-ml
```

## Funções, argumentos e closures

```py
def treinar(dados, *, passo=0.1, voltas=10):
    """Finge um treino e devolve um resumo."""
    return f"{len(dados)} exemplos, passo {passo}, {voltas} voltas"

print(treinar([1, 2, 3], voltas=50))
```

```text
3 exemplos, passo 0.1, 50 voltas
```

- `passo=0.1` é um **valor padrão**: usado quando você não informa.
- O `*` sozinho diz que, dali em diante, o argumento precisa ir **com o nome**. Sem isso, alguém escreve `treinar(dados, 50, 0.1)`, troca os dois de lugar e nenhum erro aparece.
- O texto entre três aspas é a **docstring**, a explicação da função.

Você também verá `*args` e `**kwargs`. O primeiro junta os argumentos soltos numa tupla. O segundo junta os nomeados num dicionário.

Uma **closure** é uma função criada dentro de outra, que **lembra** os valores de lá:

```py
def cria_filtro(limite):
    def passa(espera):
        return espera > limite      # limite veio de fora e foi lembrado
    return passa

lenta = cria_filtro(500)
muito_lenta = cria_filtro(2000)
print(lenta(900), muito_lenta(900))
```

```text
True False
```

Serve para fabricar funções já configuradas, como uma função de perda com o seu peso dentro.

## Iteradores e generators

Um **iterador** é qualquer coisa que sabe responder “me dê o próximo”. O `for` só faz essa pergunta, repetidas vezes, até acabar.

Um **gerador** (*generator*) é a forma mais curta de criar um. Troque `return` por `yield`. A função entrega um valor e **pausa** ali, esperando o próximo pedido:

```py
def em_lotes(itens, tamanho):
    lote = []
    for item in itens:
        lote.append(item)
        if len(lote) == tamanho:
            yield lote
            lote = []
    if lote:                  # sobrou um pedaço no fim
        yield lote

for lote in em_lotes(range(7), 3):
    print(lote)
```

```text
[0, 1, 2]
[3, 4, 5]
[6]
```

É assim que uma rede neural come milhões de imagens: um **lote** (*batch*) por vez. Veja a diferença de memória:

```py
import sys

lista = [n * n for n in range(1_000_000)]
gerador = (n * n for n in range(1_000_000))     # parênteses: gerador
print(f"lista:   {sys.getsizeof(lista):>9} bytes")
print(f"gerador: {sys.getsizeof(gerador):>9} bytes")
print("primeira soma:", sum(gerador))
print("segunda soma: ", sum(gerador))
```

```text
lista:     8448728 bytes
gerador:       208 bytes
primeira soma: 333332833333500000
segunda soma:  0
```

O tamanho da lista nem inclui os números, só os endereços deles.

Repare na segunda soma: **zero**. O gerador passa **uma vez só**. Depois que a esteira esvazia, é preciso criar outro. Esse é um erro clássico: treinar uma volta, começar a segunda e não haver mais dados.

## Context managers e exceções

O `with` garante que o que foi aberto será **fechado**, até quando dá erro no meio:

```py
with open("esperas.txt", "w", encoding="utf-8") as f:
    f.write("80\n95\noi\n70\n")

print("fechado?", f.closed)
```

```text
fechado? True
```

O objeto usado no `with` se chama **context manager**. Arquivos, conexões de banco e travas funcionam assim.

Uma **exceção** é o aviso de que algo falhou. Se ninguém a trata, o programa para. Trate com `try` e `except`, dizendo **qual** erro você espera:

```py
bons, ruins = [], []
with open("esperas.txt", encoding="utf-8") as f:
    for numero, linha in enumerate(f, start=1):
        try:
            bons.append(int(linha))
        except ValueError as erro:
            ruins.append((numero, str(erro)))

print(bons)
print(ruins)
```

```text
[80, 95, 70]
[(3, "invalid literal for int() with base 10: 'oi\\n'")]
```

O arquivo também é um iterador: o `for` recebe **uma linha por vez**, sem carregar o resto.

> [!nao] Engolir qualquer erro
>
> `except: pass` esconde tudo, até um erro de digitação no nome da variável. Seu modelo treina com metade dos dados, e ninguém avisa. Pegue o erro específico e **conte** quantas vezes ele aconteceu.

> [!atencao] Falhar cedo é um favor
>
> Em produção, continuar apesar de uma linha ruim faz sentido. Num experimento, costuma ser melhor **parar** na primeira surpresa. Se decidir continuar, defina um limite: “se mais de 1% das linhas falharem, pare tudo”.
