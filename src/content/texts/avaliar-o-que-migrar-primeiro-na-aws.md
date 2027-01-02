> [!definicao]
>
> **Avaliar** é responder, antes de mover qualquer coisa: o que temos, quem depende de quem, quanto cada um usa de verdade e qual vai primeiro.

> [!analogia] Desmontar a estante
>
> Quem puxa o livro do meio derruba os de cima. Antes de mexer, olha-se o que está apoiado em quê. A estante parece parafusada, mas quem a segura é uma enciclopédia que ninguém lê. E começa-se pela prateleira de cima, pequena e sem nada por cima dela, para aprender como os parafusos saem.

```animacao
estante-de-livros-aws
```

## As seis colunas do inventário

Uma planilha resolve, se for honesta:

| Coluna | Por quê |
| --- | --- |
| Sistema e dono | Sem dono, ninguém aprova o dia da virada |
| Onde roda e versão | Sistema operacional sem suporte muda o plano |
| CPU, memória e disco **usados** | O tamanho na AWS vem do uso, e não da etiqueta da máquina |
| Com quem conversa | A maior fonte de surpresas |
| Parada aceitável | Cinco minutos ou um domingo? |
| Tipo de dado | Dado pessoal pede cuidado com região e acesso |

## Quem fala com quem

Ninguém lembra de todas as ligações. A rede lembra. Em cada servidor, colete as conexões a cada minuto, por duas semanas que incluam um **fechamento de mês**:

```bash
# no servidor, pelo cron, a cada minuto
ss -Htn state established | awk '{print $3, $4}' >> /var/log/ligacoes.txt
```

Depois, um resumo. Este arquivo de exemplo tem o formato que sai de lá (endereço local, endereço do outro lado):

```py ligacoes.py
from collections import Counter

nomes = {"192.168.0.10": "loja", "192.168.0.20": "mysql", "192.168.0.30": "redis", "192.168.0.31": "relatorios"}
conta = Counter()
for linha in open("ligacoes.txt"):
    local, outro = linha.split()
    ip, porta = outro.rsplit(":", 1)
    if int(porta) < 10000:                       # porta baixa do outro lado: fomos nós que ligamos
        conta[(local.rsplit(":", 1)[0], ip, porta)] += 1

for (de, para, porta), n in conta.most_common():
    alvo = nomes.get(para, f"{para}  <- quem é este?")
    print(f"{nomes.get(de, de):<11} -> porta {porta:<5} de {alvo}")
```

```bash
python3 ligacoes.py
```

```text saída
loja        -> porta 3306  de mysql
loja        -> porta 6379  de redis
loja        -> porta 21    de 192.168.0.44  <- quem é este?
relatorios  -> porta 3306  de mysql
relatorios  -> porta 443   de 198.51.100.7  <- quem é este?
```

Duas descobertas que não estavam na planilha. Os relatórios leem **direto** do banco da loja, então os dois migram juntos. E a loja manda algo por FTP, porta 21, para uma máquina sem nome. Uma ligação por mês dessas para a empresa no dia errado.

## A escolha do primeiro

Dê notas de 1 a 5 e deixe a conta sugerir:

```py primeiro.py
#            valor  risco  ligações  aprende
sistemas = {
    "estoque":    (3, 2, 2, 4),
    "relatorios": (2, 1, 1, 3),
    "pedidos":    (5, 5, 5, 5),
    "site":       (3, 1, 1, 2),
}
def nota(v): return v[0] + v[3] - v[1] - v[2]
for nome, v in sorted(sistemas.items(), key=lambda x: -nota(x[1])):
    print(f"{nome:<11} {nota(v):>3}")
```

```bash
python3 primeiro.py
```

```text saída
estoque       3
relatorios    3
site          3
pedidos       0
```

Empate se resolve com a pergunta: "se der errado, quem percebe?". O primeiro sistema tem a função de **ensinar**: rede, acesso, backup, fatura. Ele precisa ser de verdade, ou não ensina; e não pode ser o do dinheiro, ou a lição sai cara.

## Ferramentas, e o que mudou

- **Migration Hub** e **Application Discovery Service**, que faziam inventário, fecharam para clientes novos em 7 de novembro de 2025 e **encerram em 31 de janeiro de 2027**. O caminho indicado é o [AWS Transform](/conceitos/aws-transform-modernizar-com-agentes).
- O **DMS Fleet Advisor**, que mapeava bancos, encerrou em 20 de maio de 2026.
- O **Migration Evaluator** continua: coleta uso por algumas semanas e devolve um estudo de custo, sem cobrar.

Para menos de dez servidores, a planilha e os dois programas acima dão conta.

```ramos
Ainda falta informação?
Não sei o uso real da máquina -> Meça duas semanas. Não copie o tamanho da etiqueta
Não sei quem é o dono -> Pare a avaliação deste e descubra. Sem dono, não vai
Não sei se alguém usa -> Veja o registro de acessos. Zero em 90 dias é candidato a desligar
Não sei se o programa roda em versão nova -> Suba uma cópia e teste, antes de marcar data
```

> [!nao] Meça na hora do aperto
>
> A média de CPU de um mês esconde a segunda-feira às nove. Anote a média **e** o pico (o valor que só 5% do tempo ultrapassa).

> [!atencao] Dois meses de inventário
>
> Avaliação que não acaba é um jeito de não migrar. Reserve duas a quatro semanas, comece com um sistema e deixe a prática corrigir a planilha.
