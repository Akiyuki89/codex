> [!definicao]
>
> Um **plano de estudos** é uma lista de entregas com data, e não uma lista de vídeos. Este foi feito para quem tem cerca de uma hora por dia e parte do zero, mirando uma primeira vaga de defesa.

> [!analogia] Aprender violão com uma música por mês
>
> Quem quer “aprender violão” compra três livros e para em março. Quem quer tocar *Asa Branca* no aniversário da avó, em junho, aprende quatro acordes e treina a troca. Em julho escolhe outra música. No fim do ano, sabe tocar violão.

```animacao
uma-musica-por-mes
```

## A conta honesta

```py horas.py
HORAS_POR_DIA = 1
DIAS_POR_SEMANA = 5
FOLGAS = 6                 # férias, provas, gripe, vida

semanas = 52 - FOLGAS
total = semanas * DIAS_POR_SEMANA * HORAS_POR_DIA
print(f"{semanas} semanas de estudo, {total} horas no ano")
for nome, parte in [("fazer: laboratório e projetos", 0.50), ("ler e assistir", 0.25),
                    ("escrever e revisar", 0.15), ("inglês técnico", 0.10)]:
    print(f"  {nome:<32}{total * parte:4.0f} h")
```

O resultado:

```text saída
46 semanas de estudo, 230 horas no ano
  fazer: laboratório e projetos    115 h
  ler e assistir                    58 h
  escrever e revisar                34 h
  inglês técnico                    23 h
```

O resumo fala em 260 horas, a conta cheia. Com seis semanas de folga, que **vão** acontecer, sobram 230. Troque os números pelos seus. Meia hora por dia dobra o prazo, e não há nada de errado nisso.

A segunda parte importa mais: metade do tempo é **fazer**.

## O ano, em quatro partes

**Janeiro a março: a base.** Sem ela, todo o resto vira decoreba.

| Mês | Assunto | Entrega do mês |
| --- | --- | --- |
| 1 | [Linux](/conceitos/usuarios-e-permissoes-para-defesa): arquivos, permissões, registros | máquina virtual própria e uma página explicando 20 linhas de log |
| 2 | [Redes](/conceitos/modelos-osi-e-tcp-ip): endereços, portas, DNS, HTTP | desenho da rede da sua casa, com uma captura comentada |
| 3 | Python e Bash do dia a dia | programa que lê um log e responde a três perguntas |

**Abril a junho: os conceitos.**

| Mês | Assunto | Entrega do mês |
| --- | --- | --- |
| 4 | princípios, senhas, criptografia em uso | relatório de uma página: a segurança da sua casa |
| 5 | como os ataques acontecem e o [ATT&CK](/conceitos/mitre-attack) | um incidente público recontado em linha do tempo |
| 6 | Windows e [Active Directory](/conceitos/active-directory-a-base) | domínio de laboratório com três usuários e auditoria ligada |

**Julho a setembro: a defesa.**

| Mês | Assunto | Entrega do mês |
| --- | --- | --- |
| 7 | juntar logs em um lugar só | [um SOC em casa](/conceitos/missao-um-soc-em-casa) |
| 8 | [escrever detecções](/conceitos/regras-de-deteccao-com-sigma) | cinco regras, cada uma com teste e alarme falso medido |
| 9 | responder a incidentes | [missão completa](/conceitos/missao-um-incidente-do-alerta-ao-relatorio), com relatório |

**Outubro a dezembro: a prova.**

| Mês | Assunto | Entrega do mês |
| --- | --- | --- |
| 10 | nuvem: contas, permissões, registros | conta gratuita endurecida, com alerta de gasto |
| 11 | projeto maior, da sua escolha | repositório público, com explicação |
| 12 | currículo, entrevistas, [certificação](/conceitos/certificacoes-da-entrada-ao-avancado) se fizer sentido | dez candidaturas enviadas |

Mas comece a se candidatar **em julho**. Entrevista ensina o que estudar.

## Quer outra direção?

Os seis primeiros meses são iguais para quase todos. Troque os três do meio:

| Direção | Julho | Agosto | Setembro |
| --- | --- | --- | --- |
| **AppSec** | como a web funciona | [ler código procurando falhas](/conceitos/ler-codigo-procurando-falhas) | [esteira segura](/conceitos/desenhar-uma-esteira-segura) |
| **Governança** | risco com números | LGPD e mapa de dados | auditoria e políticas |
| **Nuvem** | identidade e permissões | infraestrutura como código | registros e resposta |

## Uma semana comum

| Dia | Uma hora de |
| --- | --- |
| segunda | ler um artigo e escrever cinco linhas com as suas palavras |
| terça | laboratório |
| quarta | laboratório |
| quinta | inglês técnico: um relatório curto, com dicionário |
| sexta | terminar o que ficou aberto e publicar |

## Como saber se avançou

No último dia do mês, sem consulta, responda em voz alta:

- [ ] Consigo explicar o assunto para alguém de fora em dois minutos?
- [ ] Consigo refazer a entrega começando de uma pasta vazia?
- [ ] O que eu ainda finjo que entendi?

A terceira é a que vale. Escreva a resposta e comece por ela no mês seguinte.

Atrasou? Corte **conteúdo**, e não a entrega. Uma regra testada vale mais que cinco vídeos sobre regras.

## O que deixar para depois

Assembly, exploração de memória, quebrar criptografia, dez ferramentas de varredura, três certificações. Tudo isso é ótimo e pode esperar. Quem tenta aprender tudo em janeiro desiste em fevereiro.

> [!nao] Ano que muda, plano que muda
>
> Este roteiro foi escrito no fim de 2026. Nomes de ferramentas envelhecem. Linux, redes, leitura de registros e escrita clara, não.

> [!atencao] Marque a hora, não a vontade
>
> “Todo dia às 7h, na mesa da cozinha” funciona. “Quando der” não deu. Em dia ruim, quinze minutos mantêm o hábito vivo.

## Fontes

- [NICE Framework, do NIST](https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center)
