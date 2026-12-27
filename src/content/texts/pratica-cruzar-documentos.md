> [!definicao]
>
> Nesta prática, cada pergunta precisa de **dois a quatro documentos juntos**. Três estratégias montam o contexto com o **mesmo limite de tokens**, e contamos quantas conseguiram **todas** as evidências.

> [!analogia] O voo com conexão
>
> Não existe voo direto de Chapecó para Fernando de Noronha. Quem procura só por “Noronha” acha o **último** trecho e fica sem saber como sair de casa. É preciso um voo que leve a outro, que leve a outro. Faltou uma perna? A viagem **não acontece**: ter dois terços das passagens não adianta.

```animacao
voo-com-conexao-ml
```

## O enunciado

Uma empresa inventada tem 24 páginas curtas na sua wiki. Elas se ligam por links, escritos `[[assim]]`. Escreva dez perguntas que **nenhuma página responde sozinha**. Compare:

- **RAG simples**: as páginas mais parecidas com a pergunta, até encher o orçamento.
- **Expansão por links**: as três mais parecidas e as que elas citam, até dois passos. Se sobrar espaço, segue a ordem do RAG simples.
- **Contexto longo**: a wiki na ordem em que está, até onde couber.

## Passo 1: a wiki

```csv wiki.csv
titulo|texto
Checkout|Recebe o pedido do site. Chama [[Pagamentos]] para cobrar e [[Estoque]] para reservar.
Pagamentos|Cobra cartão e Pix. Grava no [[Banco Jaci]]. É da [[Equipe Caju]].
Estoque|Reserva produtos e dá baixa. Grava no [[Banco Tupã]]. É da [[Equipe Pitanga]].
Entregas|Calcula o frete e gera a etiqueta. Escreve na [[Fila Maré]]. É da [[Equipe Pitanga]].
Notificações|Envia e-mail e mensagem ao cliente. Lê a [[Fila Maré]]. É da [[Equipe Umbu]].
Relatórios|Monta os números do dia para a diretoria. Lê uma cópia do [[Banco Jaci]]. É da [[Equipe Umbu]].
Banco Jaci|PostgreSQL com backup à 1h. Segue a [[Retenção longa]]. Para voltar uma cópia, use o [[Guia de restauração]].
Banco Tupã|PostgreSQL com backup às 3h. Segue a [[Retenção curta]]. Para voltar uma cópia, use o [[Guia de restauração]].
Fila Maré|Guarda cada mensagem por 4 dias. Depois disso, siga o [[Guia de reenvio]].
Equipe Caju|Cinco pessoas. O plantão atende no canal #caju. Publica na [[Janela da manhã]].
Equipe Pitanga|Quatro pessoas. O plantão atende no canal #pitanga. Publica na [[Janela da tarde]].
Equipe Umbu|Três pessoas, só em horário comercial, no canal #umbu. Publica na [[Janela da tarde]].
Janela da manhã|Das 9h às 11h, de segunda a quinta.
Janela da tarde|Das 14h às 16h, de segunda a quarta.
Guia de restauração|Restaure em um ambiente separado e confira as contagens. A [[Equipe Umbu]] precisa aprovar.
Guia de reenvio|Reenvie em lotes de 100 e espere um minuto entre eles.
Retenção curta|As cópias ficam guardadas por 7 dias.
Retenção longa|As cópias ficam guardadas por 5 anos, por causa das regras fiscais.
Férias|Peça com 30 dias de antecedência, pelo portal de pessoas.
Primeiro dia|Retire o crachá na portaria e o computador no terceiro andar.
Viagens|Guarde os recibos. O reembolso sai em 10 dias.
Rede remota|Instale o cliente de VPN e use a chave física.
Estilo de código|O formatador roda sozinho antes de cada envio.
Reuniões|Toda reunião tem pauta escrita e dura até 45 minutos.
```

## Passo 2: as perguntas e as evidências

A lista da direita é o gabarito: **todas** as páginas são necessárias.

```csv saltos.csv
pergunta|evidencias
Que canal eu chamo se a cobrança no cartão parar?|Pagamentos;Equipe Caju
Em que horário posso publicar uma mudança no Pagamentos?|Pagamentos;Equipe Caju;Janela da manhã
Por quantos dias ficam guardadas as cópias do banco do Estoque?|Estoque;Banco Tupã;Retenção curta
A que horas roda o backup dos dados do Estoque?|Estoque;Banco Tupã
O aviso ao cliente ficou uma semana parado na fila. Como reenviar?|Notificações;Fila Maré;Guia de reenvio
Em que dias a equipe que cuida do frete pode publicar?|Entregas;Equipe Pitanga;Janela da tarde
Quem aprova a restauração do banco usado pelo Pagamentos?|Pagamentos;Banco Jaci;Guia de restauração
Que canal eu chamo se os números da diretoria vierem vazios?|Relatórios;Equipe Umbu
Entregas e Estoque podem ser publicados na mesma janela?|Entregas;Estoque;Equipe Pitanga;Janela da tarde
Se o Banco Jaci parar, que serviços são afetados?|Banco Jaci;Pagamentos;Relatórios
```

## Passo 3: as três estratégias

O `vetores.py` é o de [codificar textos em lote](/conceitos/codificar-textos-em-lote).

```py cruzar.py
import csv, re
from vetores import Codificador

ler = lambda a: list(csv.DictReader(open(a, encoding="utf-8"), delimiter="|"))
wiki, perguntas = ler("wiki.csv"), ler("saltos.csv")
nomes = [w["titulo"] for w in wiki]
links = [[nomes.index(x) for x in re.findall(r"\[\[(.+?)\]\]", w["texto"])] for w in wiki]
textos = [w["titulo"] + ". " + re.sub(r"\[\[|\]\]", "", w["texto"]) for w in wiki]

cod = Codificador("e5")
tokens = [len(cod.tok.encode(t).ids) for t in textos]
notas = cod([p["pergunta"] for p in perguntas], pergunta=True) @ cod(textos).T

def simples(k):
    return [int(i) for i in (-notas[k]).argsort()]

def por_links(k, sementes=3, passos=2):
    achados = borda = simples(k)[:sementes]
    for _ in range(passos):
        borda = [j for i in borda for j in links[i] if j not in achados]
        achados = list(dict.fromkeys(achados + borda))
    return list(dict.fromkeys(achados + simples(k)))

def tudo(k):
    return list(range(len(wiki)))

def encher(ordem, orcamento):
    dentro, gasto = set(), 0
    for i in ordem:
        if gasto + tokens[i] <= orcamento:
            dentro.add(i)
            gasto += tokens[i]
    return dentro, gasto

print("wiki inteira:", sum(tokens), "tokens |", sum(map(len, links)), "links")
```

```text
wiki inteira: 598 tokens | 21 links
```

A função `encher` é a mesma para todos. É ela que torna a disputa justa.

## Passo 4: comparar sob o orçamento

```py cruzar.py
gabarito = [{nomes.index(n) for n in p["evidencias"].split(";")} for p in perguntas]

def acertos(estrategia, orcamento):
    return [gabarito[k] <= encher(estrategia(k), orcamento)[0] for k in range(len(perguntas))]

print(f"{'orçamento':<11}{'simples':>9}{'links':>9}{'tudo':>9}")
for orcamento in (60, 100, 150, 200, 300, sum(tokens)):
    print(
        f"{orcamento:<11}"
        + "".join(f"{sum(acertos(e, orcamento)):>9}" for e in (simples, por_links, tudo))
    )
```

```text
orçamento    simples    links     tudo
60                 0        0        0
100                5        5        0
150                5        7        0
200                5        7        0
300                7       10        3
598               10       10       10
```

Cada número é: em quantas das dez perguntas **todas** as evidências entraram.

## Passo 5: onde cada uma ganha

```py cruzar.py
s, l = acertos(simples, 150), acertos(por_links, 150)
for k, p in enumerate(perguntas):
    if s[k] and l[k]: continue
    falta = gabarito[k] - encher((por_links if s[k] else simples)(k), 150)[0]
    quem = "só links" if l[k] else "só simples" if s[k] else "nenhuma"
    print(f"{quem:<11}{p['pergunta'][:40]:<42}faltou:", ", ".join(nomes[i] for i in sorted(falta)))
```

```text
só links   Que canal eu chamo se a cobrança no cart  faltou: Equipe Caju
nenhuma    Em que horário posso publicar uma mudanç  faltou: Equipe Caju, Janela da manhã
nenhuma    Por quantos dias ficam guardadas as cópi  faltou: Banco Tupã
só links   Em que dias a equipe que cuida do frete   faltou: Equipe Pitanga, Janela da tarde
nenhuma    Entregas e Estoque podem ser publicados   faltou: Equipe Pitanga, Janela da tarde
```

A coluna “faltou” mostra o que o RAG simples deixou de fora. A página da Equipe Caju não fala de cartão, e a Janela da manhã não fala de Pagamentos. Só dá para chegar até elas **passando por outra**.

## O que concluir

- Com **60** tokens, só cabem duas páginas, e ninguém atende nada. Com **100**, links e simples empatam. As páginas alcançadas pelos links não couberam.
- De **150** a **300**, seguir links ganha: 7 a 5, e depois 10 a 7. É a faixa em que há espaço para a conexão, e não para a wiki toda.
- O contexto longo só vale quando **tudo cabe**. Aí ele acerta as dez, como qualquer estratégia, e gasta 598 tokens em **toda** pergunta. Com 300, os links já faziam o mesmo.
- Para esta wiki, 598 tokens é pouco: mande tudo e vá para casa. A conta muda quando a wiki tem 5 mil páginas.

## Limitação

Medimos se as evidências **entraram**, e não se um modelo respondeu bem com elas. As três sementes e os dois passos foram escolhidos olhando estas mesmas dez perguntas. Com tão poucas, uma a mais ou a menos não decide nada: confirme em [perguntas novas](/conceitos/protocolo-de-avaliacao-de-busca). E esta wiki é bem cuidada: num acervo sem links, a segunda estratégia não existe.

## Vá além

1. Teste uma e duas sementes, em vez de três. Em que orçamento cada uma se sai melhor?
2. “Que serviços são afetados?” pede o caminho **ao contrário**: quem aponta para o Jaci. Siga também os links de volta. O que melhora, e quanto espaço custa?
3. Ligue um modelo ao contexto montado e confira se ele usa **todas** as evidências.
