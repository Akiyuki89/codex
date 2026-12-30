> [!definicao]
>
> A **apresentação executiva** transforma o relatório em uma **decisão**: o que fazer, com quanto, quem e até quando. O público entende do negócio e não precisa entender de tecnologia.

> [!analogia] O guia de turismo com vinte minutos
>
> O ônibus sai já. Ele não conta a história da cidade desde a fundação. Leva o grupo a uma janela, aponta e diz: “ali o rio subiu em 1975. A marca está na parede. É por isso que a escola nova fica no morro”. Todos entendem e lembram.

```animacao
guia-com-vinte-minutos
```

## O roteiro

| Minutos | Parte | Exemplo |
| --- | --- | --- |
| 0 a 2 | **o pedido** | “Preciso de duas semanas do Leo e R$ 6 mil” |
| 2 a 6 | **uma história** | “um aluno troca um número e lê a nota do colega” |
| 6 a 10 | **o tamanho** | o que se perde, com que chance |
| 10 a 14 | **as opções** | fazer tudo, fazer parte, aceitar |
| 14 a 20 | **perguntas e decisão** | quem, até quando |

O impulso é começar pela metodologia. Não faça isso. Se a reunião for cortada aos cinco minutos, o que precisa ter sido dito já foi.

## Opções, com preço e com sobra

Três caminhos, inclusive o de não fazer. Deixe à vista o que **sobra** de risco em cada um:

```py opcoes.py
# valores combinados com a direção; perda = custo estimado de um caso
PERDA = 90_000
opcoes = [
    ("não fazer nada", 0, 0.30),
    ("só tirar a cópia do ar e trocar senhas", 500, 0.20),
    ("isso + conferir o dono em tudo", 6_000, 0.05),
    ("tudo + refazer o portal do zero", 180_000, 0.03),
]
print(f"{'opção':<41}{'custo':>9}{'chance/ano':>12}{'perda esperada':>16}")
for nome, custo, p in opcoes:
    print(f"{nome:<41}{custo:>9}{p:>12.0%}{round(PERDA * p):>16}")
```

O resultado:

```text saída
opção                                        custo  chance/ano  perda esperada
não fazer nada                                   0         30%           27000
só tirar a cópia do ar e trocar senhas         500         20%           18000
isso + conferir o dono em tudo                6000          5%            4500
tudo + refazer o portal do zero             180000          3%            2700
```

A terceira linha se defende sozinha. A quarta também ensina: gastar trinta vezes mais quase não muda o resultado.

Seja honesto sobre os números. **São estimativas**, feitas com quem conhece a escola, e servem para comparar opções. Se disser que são exatos, a primeira pergunta boa derruba a apresentação inteira.

## Trocar as frases

| Em vez de | Diga |
| --- | --- |
| “temos uma IDOR crítica” | “um aluno lê a nota do outro” |
| “a TI deixou passar” | “o sistema não confere isto, e agora sabemos” |
| “podemos ser hackeados amanhã” | “dá para fazer isso hoje, com uma conta comum” |
| “precisamos de mais segurança” | “preciso de duas semanas do Leo” |
| “o risco é alto” | “a direção aceita que isso aconteça?” |

A segunda linha importa muito. Se alguém da equipe for exposto na sala, os próximos problemas serão escondidos.

## Perguntas que virão

- **“Isso já aconteceu?”** Responda com o que se sabe: “olhamos seis meses de registros e não vimos. Antes disso não há registro”.
- **“Por que não vimos antes?”** Sem culpa e sem defesa: “ninguém tinha testado isso”.
- **“E a concorrente, como está?”** “Não sei.” É uma resposta excelente.
- **“Dá para garantir que não acontece?”** Não. Dá para tornar difícil e para perceber cedo.

Quando não souber, diga e marque quando responde. Uma invenção pequena custa toda a confiança.

## Se a resposta for não

Pode ser. Aceitar um risco é um direito de quem decide, desde que **saiba** o que aceita. Registre com calma:

```text
Decisão   aceitar o risco do item 4 até 30/06/2027
Motivo    o sistema será trocado em julho
Quem      Marta Reis
Enquanto  alerta para mais de 5 boletins por conta (Leo)
```

Escreva sem ironia. Isto protege a direção também.

- [ ] O pedido coube em uma frase?
- [ ] Alguém de fora da área ouviu o ensaio e entendeu?
- [ ] As opções têm preço, prazo e sobra?
- [ ] Saímos com nome e data?

> [!nao] Números inventados
>
> Custos e chances são de exemplo. Monte os seus com quem conhece o caixa e com quem conhece o sistema.

> [!atencao] Ensaie com alguém da cantina
>
> Se o Beto entender em dois minutos, a direção entende. Se ele perguntar “mas o que é endpoint?”, você achou a palavra a trocar.

## Fontes

- [NIST SP 800-30: avaliar riscos](https://csrc.nist.gov/pubs/sp/800/30/r1/final)
- [NCSC: conversar com a direção](https://www.ncsc.gov.uk/collection/board-toolkit)
