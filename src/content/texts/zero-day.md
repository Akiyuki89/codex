> [!definicao]
>
> **Zero-day** é uma falha **explorada antes** de haver correção. O fabricante teve “zero dias” para consertar. Depois que a correção sai, a mesma falha passa a ser chamada de ***n-day***: já faz *n* dias que existe conserto.

> [!analogia] O cadeado que abria com uma caneta
>
> Era o mais vendido, caro e bem falado. Um dia alguém percebeu que uma tampa de caneta girava o miolo. Na semana anterior, milhares de bicicletas já dependiam dele. Quem tinha também amarrado a roda e guardado em lugar vigiado dormiu melhor.

```animacao
cadeado-e-caneta
```

## A vida de uma falha

**Do nascimento ao conserto**

```fluxo
programador -> programa: escreve o defeito, sem saber
alguém -> programa: descobre
alguém -> vítimas: usa em silêncio (zero-day)
defensor -> fabricante: percebe e avisa
fabricante -> todos: publica a correção
curiosos -> correção: comparam o antes e o depois
muitos -> atrasados: usam em quem não atualizou (n-day)
```

A última linha surpreende. A correção **ensina** onde estava o defeito. Nos dias seguintes, muito mais gente passa a saber usá-lo.

## Qual é o seu risco?

Um zero-day custa caro e se gasta ao ser usado. Tende a ir para alvos valiosos, ou para produtos que muita empresa tem na borda: VPN, firewall, servidor de e-mail, transferência de arquivos. Nesses, a exploração em massa pode começar **antes** da notícia.

Para uma escola, a conta muda de nome:

```text falhas.csv
produto,explorada_em,corrigida_em,nos_atualizamos_em
VPN da borda,2026-03-02,2026-03-10,2026-03-11
Portal (biblioteca),2026-05-20,2026-05-04,2026-07-01
Servidor de e-mail,2026-08-15,2026-08-12,2026-08-14
```

```py janela.py
import csv
from datetime import date

d = date.fromisoformat
for l in csv.DictReader(open("falhas.csv")):
    uso, fix, nos = (d(l[c]) for c in ("explorada_em", "corrigida_em", "nos_atualizamos_em"))
    zero = max(0, (fix - uso).days)
    nday = max(0, (nos - max(fix, uso)).days)
    print(f"{l['produto']:<20} dias sem conserto: {zero:>2}   dias por nossa demora: {nday:>2}")
```

O resultado:

```text saída
VPN da borda         dias sem conserto:  8   dias por nossa demora:  1
Portal (biblioteca)  dias sem conserto:  0   dias por nossa demora: 42
Servidor de e-mail   dias sem conserto:  0   dias por nossa demora:  0
```

Só o primeiro foi um zero-day. O segundo tinha conserto havia semanas e deixou a escola exposta por 42 dias. **Esse** número está nas suas mãos.

## O que segura o desconhecido

Você não conhece a falha. Conhece o **caminho** que quase toda invasão percorre depois dela:

| Depois de entrar, precisa | Você atrapalha com |
| --- | --- |
| alcançar o serviço | menos coisa exposta, VPN na frente do painel |
| rodar algo | lista de programas permitidos, contêiner só leitura |
| falar com fora | saída bloqueada por padrão |
| subir de poder | conta com pouco privilégio |
| andar pela rede | [segmentação](/conceitos/segmentacao-de-rede) |
| não ser visto | registros fora da máquina, com alerta |

É a [defesa em profundidade](/conceitos/defesa-em-profundidade) justificando o próprio custo.

## Saiu a notícia, sem correção

1. **Temos?** Produto, versão e se está exposto. Precisa de inventário pronto.
2. **Há contorno oficial?** Desligar uma função, bloquear um caminho. Siga o do fabricante.
3. **Dá para tirar da internet** até a correção? Um dia sem VPN pode ser aceitável, e quem decide é a direção.
4. **Regra temporária** no WAF ou no IPS, a chamada *correção virtual*. Compra tempo e pode ser contornada.
5. **Já fomos?** Procure sinais desde **antes** da data da notícia.
6. Saiu a correção: aplique em horas, e repita o passo 5.

Atualizar fecha a porta e **não expulsa** quem já entrou. Por isso o quinto passo aparece duas vezes.

## Onde ficar sabendo

- [ ] Lista **KEV** da CISA: o que está sendo explorado de verdade.
- [ ] Alertas do CTIR Gov e do CERT.br.
- [ ] Avisos do fabricante de cada produto da borda, no e-mail do time.
- [ ] Atualização automática em navegador, celular e sistema.

## E o “zero-day” das manchetes?

A palavra é usada para qualquer falha grave. Antes de correr, pergunte: há exploração confirmada, por quem? Exige estar logado ou na rede local? Afeta a versão que usamos? Muitas urgências encolhem aqui, e as que sobram merecem a pressa.

## Se você descobrir um

Avise o fabricante pelo canal de segurança e combine um prazo antes de falar em público. Vender ou publicar sem aviso põe gente em risco. A [divulgação responsável](/conceitos/programa-de-recompensa-e-canal-de-denuncia) protege os usuários e protege você.

- [ ] Inventário do que está na borda, com versão.
- [ ] Prazo de correção em horas para item da KEV exposto.
- [ ] Um ensaio por ano: “saiu agora, sem correção”.

> [!nao] Datas de exemplo
>
> A tabela é inventada para mostrar a conta. Não há aqui detalhes de falha alguma.

> [!atencao] Meça o segundo número
>
> Pegue as três últimas correções importantes e calcule quantos dias a escola demorou. Diminuir isso vale mais do que qualquer produto contra zero-day.

## Fontes

- [CISA: catálogo de falhas exploradas (KEV)](https://www.cisa.gov/known-exploited-vulnerabilities-catalog)
- [Google Threat Intelligence: zero-days explorados](https://cloud.google.com/blog/topics/threat-intelligence)
- [CTIR Gov: alertas](https://www.gov.br/ctir/pt-br)
