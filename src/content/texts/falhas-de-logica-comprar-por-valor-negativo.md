> [!definicao]
>
> Uma **falha de lógica** é um uso permitido pelo programa e **não previsto** pelo negócio. Não há texto estranho nem erro. O sistema faz exatamente o que foi mandado fazer.

> [!analogia] A gincana e o ponto por visita
>
> Cada visita à barraca vale um ponto. Uma equipe descobriu que podia sair e entrar pela mesma porta. Cinquenta vezes. Ninguém trapaceou no papel. Quem escreveu a regra imaginou crianças andando pela feira, e esqueceu de imaginar crianças.

```animacao
gincana-ponto-por-visita
```

## O carrinho

A cantina recebe quantidade e preço. Dois descuidos em seis linhas:

```py carrinho.py
from decimal import Decimal

PRECO = {"suco": Decimal("6.00"), "bolo": Decimal("7.50")}

def ingenuo(itens):
    return sum(Decimal(str(i["preco"])) * i["qtd"] for i in itens)

def correto(itens):
    if not 1 <= len(itens) <= 20:
        raise ValueError("carrinho vazio ou grande demais")
    total = Decimal(0)
    for i in itens:
        if set(i) != {"item", "qtd"}:
            raise ValueError("campo que não espero: " + ", ".join(sorted(set(i) - {"item", "qtd"})))
        if type(i["qtd"]) is not int or not 1 <= i["qtd"] <= 10:
            raise ValueError(f"quantidade inválida: {i['qtd']}")
        total += PRECO[i["item"]] * i["qtd"]
    return total

if __name__ == "__main__":
    print("ingênuo, quantidade -3:", ingenuo([{"item": "bolo", "preco": 7.5, "qtd": 2}, {"item": "suco", "preco": 6, "qtd": -3}]))
    print("ingênuo, preço da tela:", ingenuo([{"item": "bolo", "preco": 0.01, "qtd": 2}]))
    for itens in ([{"item": "bolo", "qtd": 2}], [{"item": "suco", "qtd": -3}], [{"item": "bolo", "qtd": 2, "preco": 0.01}]):
        try:
            print("correto:", correto(itens))
        except ValueError as e:
            print("correto: recusou,", e)
```

O resultado:

```text saída
ingênuo, quantidade -3: -3.0
ingênuo, preço da tela: 0.02
correto: 15.00
correto: recusou, quantidade inválida: -3
correto: recusou, campo que não espero: preco
```

A primeira linha deu total **negativo**: a cantina deve R$ 3 a quem comprou. O pedido é um JSON perfeito. Nenhum [WAF](/conceitos/waf-o-que-ele-pega-e-o-que-nao-pega) veria algo estranho em `-3`.

O preço nem deveria **chegar** no pedido. A tela mostra, e o servidor consulta o dele.

## As famílias

| Família | Exemplo |
| --- | --- |
| número fora da faixa | negativo, zero, enorme, com vírgula |
| valor que o cliente não decide | preço, desconto, papel, dono |
| etapa pulada | [entregar sem pagar](/conceitos/entender-a-aplicacao-antes-de-testar) |
| repetição | mesmo cupom duas vezes, estorno em dobro |
| combinação | dois descontos que passam de 100% |
| arredondamento | dividir em mil compras de meio centavo |
| devolução | comprar com cupom e receber o valor cheio |

## O que nunca pode acontecer

Escreva **invariantes**: frases que valem sempre, não importa a ordem das ações. Para a cantina:

1. o saldo nunca é negativo;
2. dinheiro devolvido nunca passa do que foi pago;
3. o que entrou = saldo + vendas.

Depois, deixe a máquina tentar. Um programa sorteia milhares de sequências e confere as frases:

```py sorteio.py
import random

class Cantina:
    def __init__(self, com_defeito):
        self.saldo, self.entrou, self.pedidos, self.defeito = 0, 0, [], com_defeito

    def carregar(self, v):
        self.saldo += v
        self.entrou += v

    def comprar(self, valor, cupom):
        pago = valor - (5 if cupom else 0)
        if 0 < pago <= self.saldo:
            self.saldo -= pago
            self.pedidos.append({"valor": valor, "pago": pago, "estornado": False})

    def estornar(self, n):
        if n < len(self.pedidos) and not self.pedidos[n]["estornado"]:
            p = self.pedidos[n]
            p["estornado"] = True
            self.saldo += p["valor"] if self.defeito else p["pago"]

    def vendas(self):
        return sum(p["pago"] for p in self.pedidos if not p["estornado"])

def procura(com_defeito, vezes=5000):
    r = random.Random(1)
    menor = None
    for _ in range(vezes):
        c, passos = Cantina(com_defeito), []
        for _ in range(r.randint(1, 8)):
            nome, args = r.choice([("carregar", (20,)), ("comprar", (r.randint(1, 15), r.random() < .5)), ("estornar", (r.randint(0, 2),))])
            getattr(c, nome)(*args)
            passos.append(f"{nome}{args}")
            if c.saldo < 0 or c.entrou != c.saldo + c.vendas():
                if menor is None or len(passos) < len(menor[0]):
                    menor = (passos, c.entrou, c.saldo + c.vendas())
                break
    return menor

print("com defeito:", *procura(True), sep="\n  ")
print("consertada: ", procura(False))
```

O resultado:

```text saída
com defeito:
  ['carregar(20,)', 'comprar(13, True)', 'estornar(0,)']
  20
  25
consertada:  None
```

Entraram R$ 20 e o sistema passou a contar R$ 25. A sequência mais curta explica o defeito: comprar com cupom e receber de volta o valor **cheio**. Ninguém precisou imaginar esse caso.

Bibliotecas de **teste por propriedade** fazem isso com mais capricho: Hypothesis em Python, fast-check em JavaScript, jqwik em Java.

## No banco também

`CHECK (qtd BETWEEN 1 AND 10)`, `CHECK (estornado <= pago)`. São curtas, e valem para qualquer tela, inclusive a que será criada no ano que vem.

## Perceber

- total zero ou negativo, desconto acima de 50%;
- a mesma pessoa usando vinte cupons no mês;
- **conciliação** diária: o que o sistema diz que vendeu contra o que o banco recebeu;
- tentativa de etapa proibida.

Monte esses alertas com quem cuida do dinheiro. Eles sabem de cor o que é estranho.

- [ ] Preço, desconto e papel nunca lidos do pedido.
- [ ] Faixa para todo número.
- [ ] Três invariantes escritas para cada fluxo com valor.
- [ ] Teste sorteado na esteira.

Os [laboratórios de lógica](https://portswigger.net/web-security/logic-flaws) da Web Security Academy são ótimos para treinar o olhar.

> [!nao] Cantina de brinquedo
>
> O defeito do estorno foi plantado. Os números usam centavos inteiros ou `Decimal`, porque números com vírgula flutuante erram contas de dinheiro.

> [!atencao] Convide quem não programa
>
> Mostre o fluxo à Rosa, da associação de pais, e pergunte: “como a senhora ganharia um lanche de graça?” Em dez minutos aparece uma ideia que o time nunca teve.

## Fontes

- [OWASP: falhas de lógica de negócio](https://owasp.org/www-community/vulnerabilities/Business_logic_vulnerability)
- [Hypothesis: testes por propriedade](https://hypothesis.readthedocs.io/en/latest/)
