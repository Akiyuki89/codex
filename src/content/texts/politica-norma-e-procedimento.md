> [!definicao]
>
> **Governança** é decidir quem manda, quais são as regras e como saber se são cumpridas. Ela vira três tipos de papel. A **política** diz o que se quer. A **norma** diz a regra. O **procedimento** diz como fazer.

> [!analogia] A regra da piscina do condomínio
>
> No estatuto: “a piscina deve ser segura para todos”. É a **política**. Na placa: “proibido vidro; criança só com adulto”. É a **norma**. Na casa de máquinas, atrás da porta: “abra o registro 2, espere dez minutos, meça o cloro”. É o **procedimento**. Ninguém põe o registro 2 na placa.

```animacao
regra-da-piscina
```

## Lado a lado

| | Política | Norma | Procedimento |
| --- | --- | --- | --- |
| Responde | por quê? o quê? | qual é a regra? | como se faz? |
| Quem aprova | a direção | a área responsável | quem executa |
| Tamanho | 1 a 2 páginas | 1 página por assunto | o que precisar |
| Muda | a cada ano ou dois | quando a tecnologia muda | sempre que o passo mudar |
| Cita produto? | nunca | raramente | sim, com nome de botão |

Há ainda a **orientação** (*guideline*): conselho, sem obrigação. Escreva com essa palavra no título, para ninguém cobrar conselho como se fosse regra.

## O mesmo assunto, nos três

```text politica-de-seguranca.md
POLÍTICA DE SEGURANÇA DA INFORMAÇÃO                      Aprovada por: Marta (direção)
Vale de: 2026-12-30            Revisar até: 2027-12-30   Dono: Eva
1. Protegemos os dados dos alunos e das famílias como parte do nosso trabalho.
2. Cada pessoa tem só o acesso de que precisa, com identidade própria.
3. Problemas são comunicados sem medo, no mesmo dia.
4. Decisões de risco são tomadas pela direção, por escrito.
5. Vale para funcionários, prestadores e sistemas da escola.
```

```text norma-de-acesso.md
NORMA DE ACESSO                                          Apoia o item 2 da política
Vale de: 2026-12-30            Revisar até: 2027-06-30   Dono: Eva
A1. Todo sistema com dado de aluno exige segundo fator.
A2. Contas são pessoais. Conta compartilhada só com exceção registrada.
A3. Acesso de quem sai é encerrado no mesmo dia.
A4. Acessos são revistos a cada trimestre pelo dono do sistema.
Exceções: pedir a Eva; valem no máximo 90 dias.
```

```text procedimento-saida-de-pessoa.md
PROCEDIMENTO: SAÍDA DE PESSOA                            Cumpre a regra A3
Quem faz: secretaria            Tempo: 10 minutos       Testado em: 2026-12-12
1. Abra Contas > Pessoas, procure o nome e clique em Suspender.
2. Confira se "Sessões ativas" mostra zero.
3. Recolha crachá e computador; anote os números na ficha.
4. Envie a ficha para Eva. Ela confere em 1 dia útil.
```

Siga a trilha: o procedimento cita a regra **A3**; a norma cita o **item 2**. Quando alguém perguntar “por que preciso fazer isto?”, a resposta está a dois passos.

## Uma boa regra dá para conferir

| Vaga | Conferível |
| --- | --- |
| “senhas devem ser fortes” | “mínimo de 15 caracteres; bloqueio de senhas já vazadas” |
| “fazer backup com frequência” | “cópia diária; restauração testada todo mês” |
| “acessos devem ser revistos” | “a cada trimestre, com a lista assinada pelo dono” |

Faça a pergunta: se eu pedir uma **prova** de que isto foi cumprido, qual seria? Sem resposta, a regra é um desejo.

## Papel vencido

Documento velho é pior que nenhum: ele manda fazer algo que já não existe. Um conferidor lê a data de cada um:

```py vencidos.py
import re
from datetime import date
from pathlib import Path

HOJE = date(2027, 7, 15)          # fingimos que o tempo passou
for arquivo in sorted(Path(".").glob("*.md")):
    texto = arquivo.read_text()
    dono = re.search(r"Dono: (\w+)", texto)
    revisar = re.search(r"Revisar até: (\S+)", texto)
    if not (dono and revisar):
        print(f"{arquivo.stem:<32} sem dono ou sem data de revisão")
        continue
    dias = (date.fromisoformat(revisar[1]) - HOJE).days
    print(f"{arquivo.stem:<32} {'VENCIDO há ' + str(-dias) if dias < 0 else 'vale por mais ' + str(dias)} dias ({dono[1]})")
```

O resultado:

```text saída
norma-de-acesso                  VENCIDO há 15 dias (Eva)
politica-de-seguranca            vale por mais 168 dias (Eva)
procedimento-saida-de-pessoa     sem dono ou sem data de revisão
```

O procedimento não tinha dono nem data. Era o nosso, e passou despercebido por quem o escreveu.

## Quando a regra não cabe

Um equipamento do laboratório só aceita senha de oito caracteres. O que fazer? Uma **exceção**: escrita, com motivo, prazo e uma proteção no lugar (rede separada, por exemplo). Sem caminho oficial para a exceção, as pessoas descumprem em silêncio, e você perde o mapa dos riscos.

## Quantos documentos?

Para uma organização pequena: **uma** política, cinco ou seis normas (acesso, uso dos equipamentos, backup, incidentes, fornecedores, dados pessoais) e os procedimentos do que se repete. Uma pasta com oitenta PDFs impressiona o auditor por dez minutos.

- [ ] Política de uma página, aprovada pela direção
- [ ] Regras com número e que dá para conferir
- [ ] Dono e data em todos
- [ ] Caminho para pedir exceção
- [ ] Lugar único e fácil de achar

> [!nao] Baixar um modelo e trocar o nome
>
> Aparece “o CISO aprovará no comitê” em uma escola que não tem nenhum dos dois. O texto promete o que ninguém fará, e a auditoria vai cobrar **a promessa**.

> [!atencao] Leia em voz alta
>
> Peça a alguém da secretaria para ler a norma e dizer, com as próprias palavras, o que muda no dia dela. Se não souber, reescreva.
