> [!definicao]
>
> **Correlacionar** é ligar eventos que, sozinhos, não dizem nada, porque pertencem à **mesma** conta ou máquina em um intervalo curto. Em vez de um alerta por evento, um **caso** por história.

> [!analogia] Tosse, febre e cansaço
>
> Uma **tosse** não leva ninguém ao médico. Um dia **cansado**, também não. Mas tosse, febre e cansaço, na **mesma pessoa**, no **mesmo dia**, fazem a mãe pegar o casaco. Se a tosse foi em março e a febre em agosto, são duas coisas. E tossir **dez vezes** ainda é só tosse: o que muda o quadro é aparecer um sintoma **diferente**.

```animacao
tosse-febre-e-cansaco-cy
```

## Pontos que envelhecem

A regra em [SIEM](/conceitos/siem) contava sinais em uma hora. Esta versão dá **peso** a cada um, e faz o ponto valer metade a cada seis horas:

```py risco.py
from datetime import datetime

PESO = {"login de país novo": 30, "muitas recusas": 25, "regra de e-mail": 35,
        "conta nova": 40, "muitos dados": 45, "programa raro": 20}
MEIA_VIDA = 6      # horas para o ponto valer metade
CORTE = 80

SINAIS = [
    ("2026-12-27 09:10", "rui", "muitas recusas"),
    ("2026-12-28 08:16", "rui", "programa raro"),
    ("2026-12-28 10:00", "lia", "login de país novo"),
    ("2026-12-28 22:05", "ana", "muitas recusas"),
    ("2026-12-28 22:07", "ana", "login de país novo"),
    ("2026-12-28 22:31", "ana", "regra de e-mail"),
    ("2026-12-28 22:40", "ana", "regra de e-mail"),
]

risco = {}
for quando, quem, sinal in SINAIS:
    agora = datetime.fromisoformat(quando)
    pontos, antes, vistos = risco.get(quem, (0.0, agora, []))
    pontos *= 0.5 ** ((agora - antes).total_seconds() / 3600 / MEIA_VIDA)
    novo = PESO[sinal] if sinal not in vistos else PESO[sinal] * 0.2
    pontos += novo
    risco[quem] = (pontos, agora, vistos + [sinal])
    print(f"{quando}  {quem:4} +{novo:4.0f} {sinal:20} total {pontos:5.1f} {'<- CASO' if pontos >= CORTE else ''}")
```

O resultado:

```text saída
2026-12-27 09:10  rui  +  25 muitas recusas       total  25.0
2026-12-28 08:16  rui  +  20 programa raro        total  21.7
2026-12-28 10:00  lia  +  30 login de país novo   total  30.0
2026-12-28 22:05  ana  +  25 muitas recusas       total  25.0
2026-12-28 22:07  ana  +  30 login de país novo   total  54.9
2026-12-28 22:31  ana  +  35 regra de e-mail      total  87.4 <- CASO
2026-12-28 22:40  ana  +   7 regra de e-mail      total  92.9 <- CASO
```

- O **Rui** teve dois sinais, com quase um dia entre eles. Os 25 pontos de ontem viraram 1,7.
- A **Lia** está em viagem. Um sinal, sem companhia.
- A **Ana** juntou três diferentes em 26 minutos.
- A última linha repete o mesmo sinal, e soma só **um quinto**.

## Escolher os pesos

Não existe tabela certa. Um caminho honesto:

**Do palpite ao número**

```fluxo
Liste os sinais que já tem
Para cada um: em 100 vezes, quantas eram reais?
Mais acerto, mais peso
Rode em 60 dias de histórico
Os casos reais passaram do corte?
Quantos casos por semana? Cabe na equipe?
```

A última pergunta decide o corte. Se a equipe trata cinco casos por dia, o corte que gera cinquenta está errado para **ela**.

## Por quem juntar

| Junte por | Bom para | Cuidado |
| --- | --- | --- |
| **Conta** | Identidade, nuvem, e-mail | Contas de serviço compartilhadas |
| **Máquina** | Programas, rede interna | Servidor com muita gente |
| **Endereço** | Ataque de fora | A escola inteira sai por um só |

Os casos mais ricos cruzam os três: a conta da Ana, na máquina do Rui, vindo de um endereço novo.

## O alerta conta a história

```text caso-0231.txt
CASO    ana, 87 pontos em 26 minutos
22:05   muitas recusas, de 198.51.100.7
22:07   entrou, de país novo, mesmo endereço
22:31   regra de e-mail encaminhando para fora
NORMAL  ana entra de Recife, das 7h às 18h
FAZER   playbook "conta invadida"
```

Um número sozinho obriga quem triou a refazer a pesquisa. Quatro linhas em ordem já **são** a pesquisa.

- [ ] Todos os sinais usam a mesma grafia da conta
- [ ] O caso mostra os fatos em ordem
- [ ] Contas de administrador têm peso extra
- [ ] Um caso aberto recebe os sinais seguintes, em vez de abrir outro
- [ ] Sinal muito grave sozinho não espera companhia

> [!nao] Exigir correlação para tudo
>
> “Backup apagado” não precisa de três sinais. Certos fatos, sozinhos, já são o alerta. Correlacione os **fracos**, e deixe os fortes tocarem direto.

> [!atencao] Paciência vence a janela
>
> Alguém que age uma vez por semana nunca soma pontos com meia-vida de seis horas. Rode uma segunda conta, mais lenta, de trinta dias, para a [caça](/conceitos/threat-hunting).
