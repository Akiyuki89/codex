> [!definicao]
>
> **Modelar ameaças** é perguntar, antes de construir, o que pode dar errado e o que faremos a respeito. O artigo sobre [STRIDE](/conceitos/modelagem-de-ameacas-com-stride) mostra a técnica. Este mostra a **reunião**: quem chamar, como conduzir e o que precisa existir no fim.

> [!analogia] Montar a peça da escola
>
> O diretor imagina a cena sozinho: linda. No ensaio, a costureira diz: “com essa saia, ela não passa na porta”. O menino da luz: “dali eu não enxergo o palco”. Cada um vê um problema que os outros **não podem** ver. Quinze minutos de palpite salvam a noite da estreia.

```animacao
peca-da-escola
```

## Quem chamar

De três a cinco pessoas:

- quem vai **escrever**;
- quem conhece a **regra** (produto, secretaria);
- quem cuida do sistema **no ar**;
- alguém para **conduzir** e anotar.

Um especialista em segurança ajuda, mas não é obrigatório. Se só ele fala, a reunião falhou.

## Os 45 minutos

| Tempo | O quê |
| --- | --- |
| 5 | o que vamos construir, em três frases |
| 10 | desenho no quadro: caixas, setas, onde ficam os dados |
| 15 | passear pelas **setas**: o que pode dar errado aqui? |
| 10 | escolher as que importam e decidir |
| 5 | dono, data, onde fica guardado |

Acabou o tempo? Pare. O que sobrou vira outra conversa curta.

## O caso

*O responsável recebe por mensagem um link para ver o boletim, sem senha.* O desenho:

**Boletim por link**

```fluxo
Secretaria pede o envio
Portal cria o link
Serviço de mensagens entrega ao celular
Responsável abre
Portal mostra o boletim
```

Quatro setas. Em cada uma, a pergunta simples: “e se…?”

- E se a mensagem for para o número **antigo**?
- E se a pessoa **encaminhar** o link para o grupo da família?
- E se alguém **adivinhar** o fim do endereço?
- E se o link ficar guardado no histórico de um computador da biblioteca?

Ninguém precisou de sigla. Se a conversa travar, use as seis letras do STRIDE como lembrete.

## Decidir

Para cada ameaça, só há quatro saídas:

| Decisão | Exemplo |
| --- | --- |
| **Reduzir** | link vale 24 horas e abre uma vez |
| **Evitar** | mostrar só “o boletim saiu”, com login para ver |
| **Transferir** | o serviço de mensagens assume a entrega, em contrato |
| **Aceitar** | escrito, com o nome de quem aceitou |

“Aceitar” é legítimo. O que não vale é aceitar **sem dizer**.

## Guardar perto do código

Um arquivo de texto no repositório, revisado como qualquer outro:

```text ameacas.csv
id,onde,ameaca,decisao,o_que,dono,prazo,estado
A1,link,alguém adivinha o endereço,reduzir,128 bits aleatórios,Eva,2027-01-08,feito
A2,link,encaminham para o grupo,reduzir,vale 24 h e uma abertura,Eva,2027-01-08,aberto
A3,mensagem,vai para número antigo,reduzir,confirmar número no semestre,Lia,2027-02-01,aberto
A4,histórico,boletim fica no computador público,aceitar,aviso na página,Marta,,aceito
A5,portal,responsável sem guarda abre,evitar,conferir vínculo na abertura,,2027-01-08,aberto
```

```py pendencias.py
import csv
import sys
from datetime import date

HOJE = date(2027, 1, 12)
problemas = 0
for a in csv.DictReader(open("ameacas.csv", encoding="utf-8")):
    if a["estado"] == "aceito" and not a["dono"]:
        aviso = "aceita por ninguém"
    elif a["estado"] == "aberto" and not a["dono"]:
        aviso = "SEM DONO"
    elif a["estado"] == "aberto" and date.fromisoformat(a["prazo"]) < HOJE:
        aviso = f"ATRASADA {(HOJE - date.fromisoformat(a['prazo'])).days} dias"
    else:
        continue
    problemas += 1
    print(f"{a['id']}  {aviso:<17} {a['ameaca']}")
print(f"{problemas} pendências")
sys.exit(problemas > 0)
```

O resultado:

```text saída
A2  ATRASADA 4 dias   encaminham para o grupo
A5  SEM DONO          responsável sem guarda abre
2 pendências
```

O programa termina com erro quando há pendência. Na [esteira](/conceitos/seguranca-no-pipeline), isso avisa antes de publicar.

A `A5` sem dono é a mais grave do dia. Todos concordaram com ela, e **cada um** achou que era do outro.

## Quando refazer

Não a cada mudança. Refaça quando:

- surge uma **seta nova** no desenho;
- entra um tipo de dado novo;
- muda quem pode acessar;
- houve um [incidente](/conceitos/aprender-sem-procurar-culpados) parecido em algum lugar.

## Conduzir sem travar

- Comece pela pessoa **mais nova** no time. Depois do chefe, ninguém discorda.
- “Isso é impossível” vira “o que impede?”.
- Discussão técnica passou de três minutos? Anote e siga.
- Agradeça a ideia estranha. A próxima será melhor.

> [!nao] O documento de 40 páginas
>
> Ninguém lê, ninguém atualiza, e em um mês ele descreve outro sistema. Uma tabela de dez linhas viva protege mais.

> [!atencao] Primeira vez?
>
> Escolha algo que **já está no ar** e que todos conhecem. Sem pressão de prazo, o time aprende o jogo, e costuma achar algo de verdade.
