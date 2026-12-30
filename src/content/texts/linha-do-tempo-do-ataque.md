> [!definicao]
>
> A **linha do tempo** é a lista dos acontecimentos do incidente em **ordem**, com a hora, a fonte e o que se conclui. Ela junta o que o invasor fez e o que a equipe fez.

> [!analogia] O álbum de fotos da viagem
>
> Cinco amigos, cinco celulares. Juntaram as fotos em uma pasta, e o pôr do sol apareceu **antes** do café da manhã. Um celular estava no fuso de casa, e outro, com o relógio errado. Só depois de acertar as horas a viagem fez sentido. E aí notaram: ninguém tinha foto **entre** as 14h e as 16h. O que houve ali?

```animacao
album-da-viagem
```

## Os relógios

Antes de ordenar, responda para **cada** fonte:

1. Em que **fuso** ela escreve?
2. O relógio dela estava **certo**?
3. A hora é a do **fato** ou a da **gravação**?

A segunda se mede: ache um evento que apareça em duas fontes e compare.

## Três fontes

O firewall escreve em horário universal. O portal escreve no horário de Brasília. O computador da secretaria estava **quatro minutos atrasado**.

```text firewall.log
2026-12-28T06:12:01Z PERMITIDO 203.0.113.50 -> portal:443
2026-12-28T06:31:20Z PERMITIDO portal -> 198.51.100.7:443 48210944 bytes
```

```text portal.log
28/12/2026 03:12:07 login ok conta=lia origem=203.0.113.50
28/12/2026 03:14:40 regra de e-mail criada conta=lia
28/12/2026 03:27:55 exportacao conta=lia arquivo=matriculas.csv linhas=1840
28/12/2026 08:20:11 login ok conta=lia origem=10.0.4.18
```

```text secretaria.log
2026-12-28 08:16:10 login conta=lia maquina=SEC-04
2026-12-28 08:41:30 aviso da usuaria: "sumiram mensagens da minha caixa"
```

Lia entrou no portal às 8h20min11 pelo relógio do portal. No computador dela, o mesmo momento está como 8h16min10. Aí está a prova dos quatro minutos.

## Juntar

```py linha.py
import re
from datetime import datetime, timedelta, timezone

BRASILIA = timezone(timedelta(hours=-3))
FONTES = {
    # arquivo: (formato da hora, fuso, correção do relógio)
    "firewall.log": ("%Y-%m-%dT%H:%M:%SZ", timezone.utc, timedelta()),
    "portal.log": ("%d/%m/%Y %H:%M:%S", BRASILIA, timedelta()),
    "secretaria.log": ("%Y-%m-%d %H:%M:%S", BRASILIA, timedelta(minutes=4, seconds=1)),
}

eventos = []
for arquivo, (formato, fuso, correcao) in FONTES.items():
    for linha in open(arquivo):
        texto = re.match(r"\S+Z|\S+ \S+", linha)[0]
        hora = datetime.strptime(texto, formato).replace(tzinfo=fuso) + correcao
        eventos.append((hora.astimezone(BRASILIA), arquivo.removesuffix(".log"), linha[len(texto):].strip()))

anterior = None
for hora, fonte, fato in sorted(eventos):
    if anterior and hora - anterior > timedelta(hours=1):
        print(f"          ... {(hora - anterior).seconds // 60} minutos sem registro ...")
    print(f"{hora:%H:%M:%S}  {fonte:<11} {fato}")
    anterior = hora
```

O resultado:

```text saída
03:12:01  firewall    PERMITIDO 203.0.113.50 -> portal:443
03:12:07  portal      login ok conta=lia origem=203.0.113.50
03:14:40  portal      regra de e-mail criada conta=lia
03:27:55  portal      exportacao conta=lia arquivo=matriculas.csv linhas=1840
03:31:20  firewall    PERMITIDO portal -> 198.51.100.7:443 48210944 bytes
          ... 288 minutos sem registro ...
08:20:11  portal      login ok conta=lia origem=10.0.4.18
08:20:11  secretaria  login conta=lia maquina=SEC-04
08:45:31  secretaria  aviso da usuaria: "sumiram mensagens da minha caixa"
```

Agora a história se lê sozinha. Entraram com a senha da Lia, criaram uma regra para **esconder** avisos, exportaram as matrículas, e quatro minutos depois saíram 48 MB para um endereço de fora.

## Ler os buracos

O programa mostrou um vazio de quase cinco horas. Vazio pede pergunta:

- Não houve nada?
- Houve, e essa fonte **não registra**?
- Houve, e alguém **apagou**?

A resposta diz que registros ligar amanhã.

## Voltar mais

O alerta original mostra três erros e um acerto, em seis segundos. Quem chuta do zero não acerta na quarta. A senha já era **quase** conhecida. **Quando** vazou? Procure a conta e o endereço nas semanas anteriores. É comum descobrir que o começo foi um mês antes do que se pensava.

Isso muda a decisão sobre [de qual backup voltar](/conceitos/erradicar-e-recuperar).

## A tabela que fica

A saída do programa é matéria-prima. O documento tem mais colunas:

| Hora (Brasília) | Fato | Fonte | Certeza | Conclusão |
| --- | --- | --- | --- | --- |
| 03:12:07 | entrada na conta da Lia | portal, firewall | alta | senha já conhecida |
| 03:14:40 | regra de e-mail | portal | alta | queria esconder avisos |
| 03:27:55 | 1.840 matrículas exportadas | portal | alta | dados pessoais afetados |
| 03:31:20 | 48 MB para fora | firewall | média | provável envio; conteúdo não visto |
| 08:45 | **soubemos** | ligação da Lia | alta | começa o nosso relógio |

A coluna **certeza** é o que separa este documento de um palpite. O firewall viu o tamanho, e não o conteúdo.

E ponha as **nossas** ações na mesma tabela, em outra cor: conta bloqueada, 8h52. Elas explicam por que certos registros param ali.

## Para fontes grandes

Com milhões de linhas, há ferramentas próprias, como o *Plaso* e o *Timesketch*. O raciocínio é o mesmo: um fuso, relógios corrigidos, uma fila só.

> [!nao] Só o que confirma a sua teoria
>
> Ao montar a história, é tentador deixar de fora a linha que não encaixa. Ponha-a, marcada. Ela costuma ser o fio do que falta descobrir.

> [!atencao] Comece no primeiro minuto
>
> Um arquivo compartilhado com três colunas, aberto quando se declara o incidente. Reconstruir de memória, três dias depois, sai errado e leva o triplo.
