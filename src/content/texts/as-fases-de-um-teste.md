> [!definicao]
>
> Um teste de segurança segue uma **metodologia**: etapas combinadas, na ordem, com uma entrega em cada uma. Isso permite que outra pessoa repita e chegue ao mesmo resultado.

> [!analogia] A consulta no dentista
>
> Primeiro, a ficha: alergia, remédio, medo. Depois o raio X, o exame com o espelhinho, a conversa sobre o que tratar, o tratamento e a orientação de escovação. E o retorno em seis meses. Quem pula a ficha descobre a alergia no meio da anestesia.

```animacao
consulta-no-dentista
```

## As sete

| Fase | Pergunta | Entrega |
| --- | --- | --- |
| 1. Combinar | o que, quando, até onde? | escopo assinado |
| 2. [Reconhecer](/conceitos/reconhecimento-e-osint) | o que já é público? | mapa |
| 3. [Varrer e enumerar](/conceitos/varredura-e-enumeracao) | o que atende, e o que diz? | inventário |
| 4. [Analisar](/conceitos/analise-de-vulnerabilidades) | o que é falha de verdade? | lista confirmada |
| 5. [Provar](/conceitos/exploracao-em-ambiente-autorizado) | dá para usar? | evidência mínima |
| 6. [Medir](/conceitos/pos-exploracao-medir-o-impacto) | e daí? | impacto no negócio |
| 7. [Relatar](/conceitos/escrever-o-relatorio) e retestar | como consertar? consertou? | relatório e confirmação |

As do meio não andam em linha reta. Um achado na quinta abre uma porta que manda de volta à segunda. É normal, e deve caber no prazo.

## O que a defesa vê em cada uma

Esta coluna quase nunca aparece nos guias, e é a que transforma um teste em treino:

| Fase | Rastro |
| --- | --- |
| Reconhecer | quase nenhum; acontece fora da sua casa |
| Varrer | muitas portas ou páginas, uma origem, pouco tempo |
| Analisar | erros incomuns, entradas estranhas no registro |
| Provar | processo ou acesso que nunca aconteceu antes |
| Medir | conta comum olhando o que não olha |

O silêncio da primeira linha explica por que se cuida do que é [público](/conceitos/o-que-a-internet-ja-sabe-sobre-voce): ali não há alarme possível.

## Para onde vai o tempo

Quem nunca participou imagina semanas digitando. Um teste de dez dias costuma parecer com isto:

```text horas.txt
combinar 8
reconhecer 6
varrer 8
analisar 20
provar 12
medir 4
relatar 18
reuniao 4
```

```bash
awk '{t+=$2; h[NR]=$1; v[NR]=$2} END {for (i=1;i<=NR;i++) {b=""; for (j=0;j<v[i]/2;j++) b=b "#"; printf "%-11s %3d h  %2d%%  %s\n", h[i], v[i], 100*v[i]/t, b}}' horas.txt
```

```text saída
combinar      8 h  10%  ####
reconhecer    6 h   7%  ###
varrer        8 h  10%  ####
analisar     20 h  25%  ##########
provar       12 h  15%  ######
medir         4 h   5%  ##
relatar      18 h  22%  #########
reuniao       4 h   5%  ##
```

Somando conversa, relatório e reunião, passa de um terço. Os números são de exemplo, e a proporção é o que importa. Proposta sem horas de escrita entrega relatório feito na véspera.

## Metodologias com nome

- **PTES**: descreve as fases de um pentest. Antigo, ainda útil como mapa.
- **NIST SP 800-115**: planejamento e execução de testes técnicos, em linguagem formal.
- **[OWASP WSTG](/conceitos/testar-aplicacoes-web-com-o-guia-da-owasp)**: o que verificar em aplicações web, item por item.
- **OSSTMM**: medição de segurança, com foco em repetição.

Escolha uma, diga qual no contrato e cite no relatório. Mais importante que a marca é registrar **o que não foi feito**.

## O que costuma dar errado

- [ ] Escopo fechado na sexta, para começar na segunda. Falta acesso, e perde-se dois dias.
- [ ] Contas de teste que não funcionam. Peça antes, e **teste** o login.
- [ ] Ambiente de homologação diferente da produção. O resultado não vale.
- [ ] Ninguém avisou o fornecedor da nuvem.
- [ ] O relatório chega, e a equipe que corrige está em férias.

> [!nao] Proporção, não regra
>
> As horas variam com o alvo. Um portal pequeno pede menos reconhecimento, e uma rede antiga pede muito mais varredura.

> [!atencao] Peça a lista do que ficou de fora
>
> Todo teste acaba antes do assunto. “Não testamos o aplicativo nem o painel do fornecedor” é uma das frases mais úteis do relatório inteiro.

## Fontes

- [PTES](https://pentest-standard.readthedocs.io/en/latest/)
- [NIST SP 800-115](https://csrc.nist.gov/pubs/sp/800/115/final)
