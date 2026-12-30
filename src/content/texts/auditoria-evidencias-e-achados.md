> [!definicao]
>
> Uma **auditoria** compara o que deveria acontecer (a regra) com o que **aconteceu** (a prova). A diferença entre os dois chama-se **achado**. O auditor não procura culpados: ele procura distância entre o papel e a vida.

> [!analogia] O bolo de cenoura da feira
>
> A receita diz “sem amendoim”. O fiscal não pergunta se tem: ele pede a **nota dos ingredientes** e escolhe, ele mesmo, um bolo do **meio** da pilha. Se você oferecer o bolo da vitrine, ele sorri e pega outro.

```animacao
bolo-da-feira
```

## O que vale como prova

| Força | Tipo | Exemplo |
| --- | --- | --- |
| forte | o auditor vê acontecer | “desative uma conta agora” |
| forte | registro do sistema, com data | lista de contas exportada na hora |
| média | documento da casa | ata assinada, chamado fechado |
| fraca | captura de tela sem data nem endereço | `imagem3.png` |
| quase nada | alguém dizer que faz | “sempre fazemos isso” |

Uma boa prova diz **o quê, de onde, quando e quem tirou**. E alguém conseguiria repeti-la.

## Testar uma regra

A norma da escola diz, em A3: “acesso de quem sai é encerrado **no mesmo dia**”. Duas listas, de sistemas diferentes, contam a verdade:

```text saída
pessoa,saiu_em         pessoa,encerrada_em
Aldo,2026-01-12        Aldo,2026-01-12
Bete,2026-01-29        Bete,2026-01-29
Ciro,2026-02-15        Ciro,2026-02-15
Dora,2026-03-04        Dora,2026-03-04
Enzo,2026-03-21        Enzo,2026-04-02
```

(À esquerda, o que o RH informou. À direita, o que o sistema de contas registrou.)

Com 20 saídas no ano, dá para conferir todas. Com 2.000, sorteia-se:

```py testa.py
import csv
import random
from datetime import date

saidas = {l["pessoa"]: l["saiu_em"] for l in csv.DictReader(open("saidas.csv"))}
contas = {l["pessoa"]: l["encerrada_em"] for l in csv.DictReader(open("contas.csv"))}

def confere(pessoa):
    if not contas.get(pessoa):
        return "conta AINDA ATIVA"
    atraso = (date.fromisoformat(contas[pessoa]) - date.fromisoformat(saidas[pessoa])).days
    return f"encerrada com {atraso} dia(s) de atraso" if atraso else None

random.seed(20261230)                       # a semente vai no relatório: qualquer um repete
amostra = random.sample(sorted(saidas), 8)
for titulo, grupo in (("amostra de 8", amostra), ("as 20", sorted(saidas))):
    ruins = {p: r for p in grupo if (r := confere(p))}
    print(f"{titulo}: {len(ruins)} fora da regra {ruins or ''}")
```

O resultado:

```text saída
amostra de 8: 1 fora da regra {'Lina': 'encerrada com 1 dia(s) de atraso'}
as 20: 3 fora da regra {'Enzo': 'encerrada com 12 dia(s) de atraso', 'Lina': 'encerrada com 1 dia(s) de atraso', 'Rute': 'conta AINDA ATIVA'}
```

A amostra achou **uma**, a mais leve. A pior, uma conta que continua ativa, ficou de fora do sorteio. É isso que uma amostra é: uma ideia, e não uma garantia. A regra prática: achou uma em oito? Aumente a amostra, ou confira todas.

A **semente** do sorteio fica anotada. Assim, ninguém pode dizer que o auditor escolheu a dedo, e o auditado também não escolhe.

## Escrever o achado

Cinco partes, sempre:

```text achado-03.md
ACHADO 3   Contas de ex-funcionários continuam ativas                  Gravidade: alta
Regra      Norma de acesso, A3: encerrar no mesmo dia.
Fato       De 20 saídas em 2026, 3 fora da regra. Uma conta segue ativa há meses.
           Prova: saidas.csv e contas.csv, exportadas em 2026-12-30 às 10h, por Eva.
Causa      O RH avisa por e-mail pessoal da Lia. Nas férias dela, ninguém viu.
Efeito     Um ex-funcionário pode ler dados de alunos.
Sugestão   Aviso automático do sistema do RH para a fila da secretaria.
Resposta   Marta: concordo. Conta encerrada hoje; aviso automático até 31/01. Dono: Eva.
```

Compare com “falhas no processo de desligamento”. Ninguém sabe o que fazer com isso.

A linha mais difícil é a **causa**. Pergunte “por quê?” até sair das pessoas e chegar ao processo. “A Lia esqueceu” é uma pessoa. “O aviso depende de uma caixa de entrada” é um processo, e tem conserto.

## Do outro lado da mesa

Você vai ser auditado. Cinco conselhos:

1. Responda **o que foi perguntado**, com a prova. Sem discurso.
2. Não sabe? “Vou verificar e respondo até as 15h.” E responda.
3. **Nunca** crie ou ajuste prova na véspera. Ata com data de março, feita em dezembro, transforma um esquecimento em fraude.
4. Achou o problema antes dele? Conte, com o plano. Pesa a seu favor.
5. Discorda? Mostre o fato. O auditor também erra.

## Auditar a si mesmo

A auditoria interna é o ensaio. Quem faz não pode ter feito o trabalho: Eva não audita as contas que administra; Leo pode. Um tema por mês cabe na agenda de qualquer casa:

- [ ] janeiro: quem saiu perdeu o acesso?
- [ ] fevereiro: a cópia restaura?
- [ ] março: exceções vencidas?
- [ ] abril: fornecedores com comprovante?
- [ ] maio: alguém olha os alertas?

> [!nao] Consertar só os três casos
>
> Fecham as três contas, e o achado some. No ano que vem, são outras três. Se a causa não mudou, nada mudou.

> [!atencao] Prova que nasce sozinha
>
> O melhor controle é o que deixa rastro sem ninguém pensar: o chamado, o registro, o teste automático. Se a prova exige trabalho extra, ela vai faltar.
