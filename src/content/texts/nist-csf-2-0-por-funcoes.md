> [!definicao]
>
> O **NIST CSF 2.0** é um mapa de resultados de segurança, publicado pelo governo dos Estados Unidos em 2024 e usado no mundo todo. Ele se organiza em **seis funções**, que se dividem em 22 categorias e 106 itens. Uma visão geral, ao lado da ISO e do CIS, está em [ISO 27001, NIST CSF e CIS Controls](/conceitos/iso-27001-nist-csf-e-cis-controls).

> [!analogia] Cuidar de um restaurante
>
> Alguém decide as regras (**governar**). Há a lista do que existe na despensa (**identificar**). Luva, touca e geladeira na temperatura (**proteger**). O alarme da geladeira e o nariz do cozinheiro (**detectar**). O que fazer se alguém passa mal (**responder**). E como reabrir amanhã (**recuperar**). Quem só compra luvas não tem um restaurante seguro.

```animacao
cuidar-do-restaurante
```

## As seis, em perguntas

| Função | Sigla | A pergunta | Na escola |
| --- | --- | --- | --- |
| **Governar** | GV | quem decide, com que regra? | Marta aprova a política e os riscos |
| **Identificar** | ID | o que temos e o que pode dar errado? | lista de sistemas, dados e riscos |
| **Proteger** | PR | o que evita ou reduz? | segundo fator, atualizações, cópias |
| **Detectar** | DE | como ficamos sabendo? | registros reunidos, alertas |
| **Responder** | RS | o que fazemos na hora? | plano, papéis, contatos |
| **Recuperar** | RC | como voltamos? | restauração testada, aviso às famílias |

Governar é a novidade da versão 2.0 e fica no **centro**: ela diz às outras cinco quanto é suficiente.

## Onde estamos, aonde vamos

O CSF chama de **perfil** um retrato. Faz-se dois: o **atual** e o **alvo**. A nota de 0 a 4 abaixo é uma escala nossa, simples:

```text perfil.csv
funcao,item,atual,alvo,dono
Governar,Riscos aceitos por escrito,1,3,Marta
Governar,Fornecedores avaliados,0,2,Marta
Identificar,Lista de sistemas e donos,3,3,Eva
Identificar,Mapa dos dados pessoais,1,3,Lia
Proteger,Segundo fator,3,4,Eva
Proteger,Atualizações em dia,3,3,Leo
Proteger,Cópias que não se apagam,2,3,Eva
Detectar,Registros em um lugar só,1,3,Leo
Detectar,Alguém olha os alertas,1,3,Leo
Responder,Plano escrito e treinado,2,3,Eva
Recuperar,Restauração testada,1,4,Eva
Recuperar,Aviso às famílias pronto,0,2,Lia
```

```py perfil.py
import csv
from collections import defaultdict

linhas = [{**l, "atual": int(l["atual"]), "alvo": int(l["alvo"])} for l in csv.DictReader(open("perfil.csv"))]
grupos = defaultdict(list)
for l in linhas:
    grupos[l["funcao"]].append(l)

print("função        hoje  alvo")
for nome, itens in grupos.items():
    hoje, alvo = (sum(i[c] for i in itens) / len(itens) for c in ("atual", "alvo"))
    print(f"{nome:<12} {hoje:>5.1f} {alvo:>5.1f}  {'#' * round(hoje * 4):<12}{'.' * round((alvo - hoje) * 4)}")

print("\nmaiores distâncias:")
for l in sorted(linhas, key=lambda l: l["atual"] - l["alvo"])[:4]:
    print(f"  {l['item']} ({l['atual']} -> {l['alvo']}), {l['dono']}")
```

O resultado:

```text saída
função        hoje  alvo
Governar       0.5   2.5  ##          ........
Identificar    2.0   3.0  ########    ....
Proteger       2.7   3.3  ########### ...
Detectar       1.0   3.0  ####        ........
Responder      2.0   3.0  ########    ....
Recuperar      0.5   3.0  ##          ..........

maiores distâncias:
  Restauração testada (1 -> 4), Eva
  Riscos aceitos por escrito (1 -> 3), Marta
  Fornecedores avaliados (0 -> 2), Marta
  Mapa dos dados pessoais (1 -> 3), Lia
```

O retrato mais comum do mundo: **Proteger** bem à frente, e **Recuperar** lá embaixo. A escola compra trancas e nunca testou se consegue voltar. A primeira tarefa do plano saiu sozinha.

O alvo **não** é 4 em tudo. Lista de sistemas já está onde precisa. O dinheiro vai para onde a distância incomoda.

## Os níveis de maturidade

O CSF tem também quatro **níveis** (*tiers*), que descrevem o **jeito** de trabalhar:

| Nível | Em uma frase |
| --- | --- |
| 1, Parcial | cada um faz do seu jeito, quando lembra |
| 2, Informado pelo risco | sabemos o que importa, e nem todos seguem |
| 3, Repetível | há regra, e ela é seguida e revista |
| 4, Adaptável | aprendemos com o que acontece e mudamos rápido |

Não é um jogo a zerar. Para muitos, o 3 é um ótimo lugar para morar.

## Do mapa à segunda-feira

O CSF diz “os registros são reunidos e analisados”. Não diz com que programa. Para o **como**, junte uma lista de ações, como o [CIS](/conceitos/cis-controls-por-onde-comecar). O próprio NIST oferece referências cruzadas entre os dois.

Um exemplo, do mapa à tarefa:

| Do mais geral | |
| --- | --- |
| função | Recuperar (RC) |
| resultado | a restauração é executada e conferida |
| prática | restaurar uma cópia por mês, sorteada |
| tarefa | Eva, primeira terça do mês, 1 hora, com relógio |

## Usar em uma tarde

- [ ] Uma pessoa de cada área na sala
- [ ] Doze itens, dois por função. Os 106 ficam para depois
- [ ] Nota de hoje com **prova**, e não com esperança
- [ ] Alvo decidido pela direção
- [ ] Três maiores distâncias viram tarefas, com dono e data
- [ ] Repetir em seis meses, com a mesma régua

> [!nao] Dar nota pelo que se comprou
>
> “Temos ferramenta de alertas: nota 4.” Alguém olha? O alerta de teste foi respondido? Sem isso, é 1.

> [!atencao] Mostre o gráfico
>
> Doze linhas e um desenho simples dizem à direção, em um minuto, onde está o buraco. É melhor que qualquer relatório.

## Fontes

- [NIST CSF 2.0 (documento)](https://nvlpubs.nist.gov/nistpubs/CSWP/NIST.CSWP.29.pdf)
- [Página do CSF no NIST](https://www.nist.gov/cyberframework)
