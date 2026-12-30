> [!definicao]
>
> **Continuidade de negócios** é continuar atendendo quando algo importante para. A **BIA** (*business impact analysis*) descobre o que dói mais, e quando. Dela saem dois números: **RTO**, o tempo máximo até voltar, e **RPO**, o máximo de dados que se aceita perder, medido em tempo.

> [!analogia] Falta luz no meio da festa
>
> Quanto tempo as crianças aguentam no escuro? Vinte minutos, talvez. É o **RTO**. O bolo já foi gravado em vídeo até a metade: o que não gravou, perdeu. É o **RPO**. E alguém trouxe velas e um violão, para a festa seguir **enquanto** a luz não volta.

```animacao
luz-na-festa
```

## Os dois relógios

**Uma terça-feira ruim**

```fluxo
06h00 | última cópia de segurança
11h00 | o servidor morre
11h00 a 06h00 | cinco horas de trabalho perdidas: é o RPO de verdade
15h30 | o portal volta
11h00 a 15h30 | quatro horas e meia paradas: é o RTO de verdade
```

O RPO olha para **trás**, e o RTO, para a **frente**. Cópia uma vez por dia significa aceitar perder **um dia**. Não há discussão possível.

## A entrevista

Pergunte a quem usa, e não a quem opera. Para cada atividade: o que acontece se parar por 1 hora? 4 horas? Um dia? Uma semana?

| Atividade | 1 hora | 4 horas | 1 dia | 1 semana |
| --- | --- | --- | --- | --- |
| lançar notas | nada | incômodo | incômodo | grave |
| consultar alergias, na cantina | **grave** | grave | grave | grave |
| receber matrículas (janeiro) | incômodo | grave | grave | desastre |
| pagar funcionários (dia 5) | nada | nada | grave | desastre |

Duas descobertas típicas. A cantina, que a TI achava sem importância, é a mais urgente: envolve a saúde de crianças. E a urgência **muda com o calendário**.

## Os números combinados

```text metas.csv
sistema,rto_h,rpo_h,copia_a_cada_h,ultimo_teste_h
Lista de alergias,0.5,24,24,0.2
Portal do aluno,4,1,24,6.5
Folha de pagamento,24,24,24,9
Biblioteca,72,24,168,
```

```py metas.py
import csv

for l in csv.DictReader(open("metas.csv")):
    problemas = []
    if float(l["copia_a_cada_h"]) > float(l["rpo_h"]):
        problemas.append(f"cópia a cada {l['copia_a_cada_h']} h não cumpre RPO de {l['rpo_h']} h")
    if not l["ultimo_teste_h"]:
        problemas.append("volta nunca testada")
    elif float(l["ultimo_teste_h"]) > float(l["rto_h"]):
        problemas.append(f"voltou em {l['ultimo_teste_h']} h; a meta é {l['rto_h']} h")
    print(f"{l['sistema']:<20} {'; '.join(problemas) or 'ok'}")
```

O resultado:

```text saída
Lista de alergias    ok
Portal do aluno      cópia a cada 24 h não cumpre RPO de 1 h; voltou em 6.5 h; a meta é 4 h
Folha de pagamento   ok
Biblioteca           cópia a cada 168 h não cumpre RPO de 24 h; volta nunca testada
```

O portal **prometia** voltar em quatro horas, perdendo no máximo uma de trabalho. A conferência mostra que nenhuma das duas é verdade. Só há duas saídas honestas: gastar mais, ou prometer menos. As duas são da direção.

## Quanto custa apertar

| Meta | O que exige | Custo |
| --- | --- | --- |
| voltar em 3 dias, perder 1 dia | cópia diária, alguém que sabe restaurar | baixo |
| voltar em 4 h, perder 1 h | cópias frequentes, passo a passo ensaiado | médio |
| voltar em minutos, perder quase nada | tudo em dobro, em outro lugar | alto |

Quando alguém diz “não pode parar **nunca**”, mostre a terceira linha com o preço. A resposta costuma mudar.

## Funcionar sem o sistema

O plano que salva o dia raramente é técnico:

- a lista de alergias **impressa**, na cozinha, trocada toda segunda-feira;
- formulário de papel para matrícula;
- lista de telefones que não mora no sistema parado;
- quem decide usar o plano, e quem fala com as famílias.

E a volta: quem digita os papéis depois, e quem confere?

## O plano em uma folha

```text plano.md
SE O PORTAL PARAR
Decide usar este plano   Marta; na falta dela, Eva         Vale após: 1 hora parado
Continuamos assim        alergias: folha na cozinha; matrícula: formulário azul (armário 2)
Avisamos                 famílias: Lia, por mensagem, texto pronto na pasta "avisos"
Voltamos assim           Eva segue restaurar-portal.md (última vez: 6h30, em 12/12)
Ordem                    1 alergias  2 portal  3 folha (1º se for dia 3 a 5)  4 biblioteca
Voltou?                  Lia testa cinco contas; formulários digitados no mesmo dia
Cópias desta folha       parede da secretaria, casa da Marta, casa da Eva
```

A última linha importa: um plano guardado **no servidor que caiu** é uma piada antiga que continua acontecendo.

- [ ] Entrevista feita com quem usa
- [ ] RTO e RPO aprovados pela direção
- [ ] Volta testada, com relógio, no último semestre
- [ ] Jeito de trabalhar sem o sistema
- [ ] Folha impressa em três lugares

> [!nao] Tudo é prioridade 1
>
> Se dez sistemas precisam voltar em uma hora, nenhum volta. Force uma **fila**: se só um pudesse voltar hoje, qual seria?

> [!atencao] Comece pelo teste
>
> Escolha um sistema e restaure amanhã, com um cronômetro. O número real, na mesa, vale mais que um mês de reuniões.
