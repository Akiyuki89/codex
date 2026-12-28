> [!definicao]
>
> Todo exemplo de um modelo que prevê o futuro tem uma **data de corte**. Antes dela fica a **janela de observação**, de onde saem os atributos. Depois dela fica o **horizonte**, de onde sai o rótulo.

> [!analogia] O retrovisor e o para-brisa
>
> Dirigindo, você olha o **retrovisor** para saber de onde vem e o **para-brisa** para saber aonde vai. O carro está sempre **entre** os dois. Se o retrovisor mostrasse a rua da frente, seria ótimo para estacionar e péssimo para aprender a dirigir: no carro de verdade, ele não mostra.

```animacao
retrovisor-e-para-brisa-ml
```

## O desenho

```text
|<------ observação ------>|<- folga ->|<---- horizonte ---->|<- atraso ->|
        atributos        corte                rótulo             já se sabe
```

Vamos dar números. A equipe quer saber **quais contas vão parar de usar** o sistema, com tempo de ligar para elas:

| Peça | Escolha |
| --- | --- |
| Unidade | Uma conta |
| Corte | Toda segunda-feira |
| Observação | Os 30 dias antes |
| Folga | 0 dia, para começar |
| Horizonte | Os 14 dias depois |
| Atraso | 2 dias, até os últimos eventos chegarem |

## Unidade, população e elegibilidade

**Unidade** é o que recebe **uma** previsão. Conta? Usuário? Conta em cada semana? Ela sai da ação: se a equipe liga para a **empresa**, a unidade é a conta.

**População** é o conjunto de todas as unidades em que o modelo será usado. **Elegibilidade** é a regra de quem entra **em cada corte**:

```py
from datetime import date, timedelta

corte = date(2026, 3, 16)
contas = {   # nome: (criada em, último uso, cancelou em)
    "acme":  (date(2025, 6, 1),  date(2026, 3, 12), None),
    "nova":  (date(2026, 3, 10), date(2026, 3, 15), None),
    "foi":   (date(2025, 1, 5),  date(2026, 1, 20), date(2026, 2, 1)),
    "muda":  (date(2025, 8, 8),  date(2026, 1, 9),  None),
}

def elegivel(criada, ultimo_uso, cancelou):
    if cancelou and cancelou <= corte:
        return "não: já cancelou"
    if corte - criada < timedelta(days=30):
        return "não: menos de 30 dias de história"
    if corte - ultimo_uso > timedelta(days=30):
        return "não: já estava parada"
    return "sim"

for nome, dados in contas.items():
    print(f"{nome:<5} {elegivel(*dados)}")
```

```text
acme  sim
nova  não: menos de 30 dias de história
foi   não: já cancelou
muda  não: já estava parada
```

A última regra importa muito. Prever que uma conta **parada há dois meses** ficará parada é fácil, infla o acerto e não ajuda ninguém. E toda regra de elegibilidade só pode usar o que se sabia **no corte**.

## Janela de observação

Quanto olhar para trás?

- **Curta demais** (3 dias): um feriado vira “sinal”.
- **Longa demais** (2 anos): mistura o cliente de hoje com o de outra época, e exclui quem é novo.

Uma saída comum é usar **várias** ao mesmo tempo, como 1, 7 e 30 dias. A comparação entre elas mostra **mudança**: 2 acessos nesta semana, depois de uma média de 10, é diferente de 2 depois de 2. O artigo sobre [atributos](/conceitos/engenharia-de-atributos) continua daqui.

## Horizonte e atraso do rótulo

O **horizonte** é o período da pergunta. Ele sai da ação: precisa ser longo o bastante para dar tempo de agir, e curto o bastante para a resposta ainda ter relação com o presente.

A **folga** (*gap*) separa o corte do horizonte. Se a equipe leva 3 dias para receber a lista e ligar, prever o que acontece **amanhã** não serve.

O **atraso do rótulo** é quanto se espera para **saber a verdade**. Com horizonte de 14 dias e 2 de atraso, o corte de hoje só terá rótulo daqui a 16:

```py
hoje = date(2026, 4, 15)
folga, horizonte, atraso = 0, 14, 2

def rotulo_pronto_em(corte):
    return corte + timedelta(days=folga + horizonte + atraso)

for c in (date(2026, 3, 16), date(2026, 3, 30), date(2026, 4, 6), date(2026, 4, 13)):
    pronto = rotulo_pronto_em(c)
    print(c, "→ rótulo em", pronto, "| usável hoje?", "sim" if pronto <= hoje else "não")
```

```text
2026-03-16 → rótulo em 2026-04-01 | usável hoje? sim
2026-03-30 → rótulo em 2026-04-15 | usável hoje? sim
2026-04-06 → rótulo em 2026-04-22 | usável hoje? não
2026-04-13 → rótulo em 2026-04-29 | usável hoje? não
```

Os dois últimos cortes **não podem** entrar no treino. Quem os inclui marca como “não parou” gente que ainda não teve tempo de parar. A [prática deste módulo](/conceitos/pratica-rotulo-de-inatividade) mede o estrago.

| Horizonte | Vantagem | Preço |
| --- | --- | --- |
| Curto | O rótulo chega logo, e o modelo aprende o presente | Pouco tempo para agir |
| Longo | Mais tempo para agir | O rótulo demora, e a previsão é mais difícil |

> [!sim] Desenhe a linha do tempo antes do código
>
> Uma seta no papel, com corte, janelas e datas de verdade. É o desenho mais barato do projeto e o que mais evita retrabalho.

> [!nao] Escolher o horizonte porque deu melhor nota
>
> Prever “vai parar em 1 dia” pode dar uma métrica linda e nenhuma utilidade. O horizonte vem da operação.

> [!atencao] O corte tem hora
>
> “Dia 16” é ambíguo: meia-noite de começo ou de fim? Uma diferença de 24 horas coloca um dia inteiro de futuro dentro dos atributos. Escreva “16 de março, 00:00, UTC” e use o mesmo limite no treino e em produção.
