> [!definicao]
>
> **Sobreaviso** é ficar à disposição, fora do expediente, esperando ser chamado. **Esgotamento** (*burnout*) é o resultado de estresse crônico no trabalho que não foi cuidado: exaustão, distância do que se faz e sensação de não dar conta.

> [!analogia] O goleiro da pelada que virou campeonato
>
> Uma partida ele pega com prazer. Na quinta seguida, sem reserva, começa a cair atrasado. A bola não ficou mais rápida. O time grita “atenção!”, e atenção era justamente o que tinha acabado. O que falta no banco é outro goleiro.

```animacao
goleiro-sem-reserva
```

## Por que isto está em um curso técnico

Porque decisão ruim às 4h da manhã é uma falha de segurança. E porque a área tem combustível próprio para o cansaço:

- o ataque não tem horário;
- quando tudo vai bem, ninguém nota; quando vai mal, todos olham;
- parece que nunca se terminou;
- muito alarme falso, que treina o corpo a acordar por nada.

Não é impressão. Uma pesquisa de 2026 com 300 líderes de TI e segurança nos Estados Unidos encontrou, em média, 10,8 horas extras por semana. A mesma pesquisa traz o outro lado: 94% escolheriam a carreira de novo.

## Medir o plantão

“O plantão está pesado” se discute. Número se resolve. Eva guardou um mês de chamados noturnos:

```text noites.csv
semana,quem,hora,era_real,minutos
1,leo,23:40,nao,15
1,leo,03:12,nao,20
1,leo,04:05,nao,10
1,leo,04:50,sim,95
2,leo,02:30,nao,20
2,leo,22:15,sim,30
3,caio,01:20,nao,15
3,caio,05:10,nao,10
4,leo,03:00,nao,20
4,leo,03:45,nao,15
```

```py plantao.py
import csv
from collections import Counter, defaultdict

linhas = list(csv.DictReader(open("noites.csv")))
por_semana = defaultdict(list)
for l in linhas:
    por_semana[l["semana"], l["quem"]].append(l)

for (semana, quem), ls in por_semana.items():
    madrugada = [l for l in ls if "00:00" <= l["hora"] < "06:00"]
    falsos = sum(l["era_real"] == "nao" for l in ls)
    print(f"semana {semana}  {quem:<5} {len(ls)} chamados, {len(madrugada)} de madrugada, {falsos} à toa")

semanas = Counter(quem for _, quem in por_semana)
print("\nsemanas por pessoa:", dict(semanas))
print(f"chamados à toa: {sum(l['era_real'] == 'nao' for l in linhas) / len(linhas):.0%}")
```

O resultado:

```text saída
semana 1  leo   4 chamados, 3 de madrugada, 3 à toa
semana 2  leo   2 chamados, 1 de madrugada, 1 à toa
semana 3  caio  2 chamados, 2 de madrugada, 2 à toa
semana 4  leo   2 chamados, 2 de madrugada, 2 à toa

semanas por pessoa: {'leo': 3, 'caio': 1}
chamados à toa: 80%
```

Dois problemas saltam. Leo cobriu três das quatro semanas, e quase tudo que o acordou não era nada. Nenhum dos dois se resolve com “força, Leo”.

## Consertar o plantão

- [ ] **Só acorda o que não pode esperar.** Pergunta de corte: *alguém faria algo diferente às 3h do que às 8h?* Se não, vira tarefa da manhã.
- [ ] **Todo chamado à toa vira conserto** no dia seguinte, em horário de trabalho. Sem isso, ele volta. O método está em [alarme falso](/conceitos/alarme-falso-medir-e-reduzir).
- [ ] **Rodízio com folga de verdade**: de preferência, não mais de uma semana em cada quatro.
- [ ] **Dois nomes** por turno, para o caso de o primeiro não poder.
- [ ] **Roteiro para o sono**: passos curtos, escritos para quem acabou de acordar.
- [ ] **Compensar**: noite ruim, manhã livre, sem precisar pedir.

Equipe pequena demais para isso? Então o plantão de 24 horas não existe, só parece existir. Diga por escrito e avalie contratar o turno da noite de fora.

## Durante um incidente longo

A adrenalina engana: no segundo dia, todos se sentem bem e erram o dobro. Combine **no começo**, com a cabeça fresca:

| Combinado | Como |
| --- | --- |
| turnos | no máximo 12 horas, com passagem escrita |
| quem manda descansar | uma pessoa que não está investigando |
| comida e água | tarefa de alguém, com nome |
| decisão irreversível | sempre duas pessoas, nunca depois de 16 horas acordado |
| mundo de fora | um porta-voz, para os outros trabalharem |
| voltar para casa | táxi depois de noite virada |

E quando acabar: um dia de descanso **antes** da reunião de análise. A análise procura causas no sistema, [e não culpados](/conceitos/aprender-sem-procurar-culpados). Quem errou de madrugada já está se culpando o bastante.

## O que é direito, no Brasil

- **Sobreaviso.** A Súmula 428 do Tribunal Superior do Trabalho diz que o celular da empresa, sozinho, não caracteriza sobreaviso. Mas quem fica em **regime de plantão**, à distância, esperando ser chamado, está em sobreaviso. A prática comum é pagar um terço da hora normal, e hora cheia, com adicional, quando chamado.
- **Riscos psicossociais.** Desde 26 de maio de 2026, a fiscalização da norma NR-1 pode cobrar das empresas que incluam fatores como sobrecarga e assédio no gerenciamento de riscos.

Isso vale para contrato pela CLT. Em caso concreto, procure o sindicato ou um advogado.

## Sinais em você

Repare se, por **semanas**:

- você acorda sem descanso, ou confere o celular dormindo;
- ficou cínico com algo que gostava;
- pequenos pedidos dão raiva;
- erros bobos aumentaram;
- parou de ver gente, comer direito ou se mexer.

Um deles, em semana ruim, é a vida. Vários, por semanas, pedem ação:

1. **conte a alguém** esta semana: chefe, colega, família;
2. **corte uma coisa**, e não acrescente uma;
3. **procure um profissional de saúde**. A Unidade Básica de Saúde atende pelo SUS, e muitas empresas têm apoio psicológico;
4. se a dor estiver insuportável ou vierem pensamentos de se machucar, ligue **188**, do CVV. É gratuito, funciona 24 horas, e também há conversa pelo site. Em emergência, **192**.

Ver um colega assim? Pergunte direto e sem plateia: *“você não parece bem, quer conversar?”*. Depois escute, sem consertar.

## Para quem lidera

O time copia o que você faz. Se você responde às 23h, o recado foi dado. Marque férias e cumpra. Diga “hoje errei por cansaço, vou parar”. E, quando alguém pedir ajuda, a primeira frase é *“obrigado por contar”*.

> [!nao] Isto não é orientação médica
>
> O texto ajuda a organizar o trabalho e a perceber sinais. Diagnóstico e tratamento são com profissionais de saúde.

> [!atencao] Desligue o que não acorda ninguém
>
> Nesta semana, escolha o alerta que mais tocou à toa e tire-o da madrugada. É a melhoria de segurança mais barata do mês.

## Fontes

- [Help Net Security: horas extras e esgotamento, março de 2026](https://www.helpnetsecurity.com/2026/03/04/ciso-cybersecurity-workforce-burnout/)
- [Legisweb: a nova redação da Súmula 428 do TST](https://www.legisweb.com.br/noticia/?id=6477)
- [Migalhas: NR-1 e os riscos psicossociais](https://www.migalhas.com.br/quentes/456649/nr-1-entra-em-vigor-nesta-terca-feira-entenda-o-que-muda)
- [CVV: 188](https://cvv.org.br/)
