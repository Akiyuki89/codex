> [!definicao]
>
> **Divulgação coordenada** é avisar o responsável por uma falha em particular, dar tempo razoável para a correção e só então, se for o caso, contar ao público. “Responsável” é o nome antigo da mesma ideia.

> [!analogia] O bueiro sem tampa
>
> Você quase caiu. Não desce para medir a profundidade. Põe um galho para avisar quem vem, liga para a prefeitura e diz a rua. Se ninguém vier em um mês, conta no jornal do bairro. E não cobra da prefeitura pelo telefonema.

```animacao
bueiro-sem-tampa
```

## Os primeiros dez minutos

1. **Pare.** Não abra mais nada “para ter certeza”.
2. **Não copie** dado de ninguém.
3. **Anote**: hora, endereço, o que fez, o que viu.
4. **Procure o canal**: `/.well-known/security.txt`, página de segurança, programa de recompensa.
5. **Avise** em particular.

O primeiro item protege você. No Brasil **não há** uma lei que ampare de forma direta o pesquisador de boa-fé. Entrar em sistema alheio sem autorização é crime, com ou sem boa intenção. Se havia programa publicado, siga as regras dele. Se não havia, **não teste**: avise só aquilo em que tropeçou.

## O aviso que funciona

```text aviso.txt
Assunto: possível falha de segurança no portal

Olá. Uso o portal como responsável por um aluno.
Hoje, às 10h20, ao digitar o número do boletim errado, vi o de outra
criança. Fechei na hora, não guardei nada e não repeti.

Endereço: /boletins/(número)
O que esperava: uma recusa.

Posso explicar por telefone. Não pretendo publicar nada antes de vocês
corrigirem. Podem confirmar que receberam?

Rosa
```

O que **não** está ali: exigência, prazo em tom de ameaça, pedido de pagamento. “Pago ou publico” transforma um aviso em extorsão. Se existir recompensa, ela estará escrita na página deles.

## O relógio

| Dia | Passo |
| --- | --- |
| 0 | aviso enviado |
| até 5 | confirmação; sem resposta, tente outro contato |
| até 15 | combinar data |
| 90 | prazo mais usado para tornar público |
| depois da correção | texto conjunto, com crédito a quem achou |

Noventa dias é um costume, e não uma lei. Falha **já usada** por criminosos pede bem menos. Correção difícil, com boa-fé dos dois lados, pode pedir mais.

Se ninguém responde, há quem ajude a mediar: o **CERT.br** no Brasil e o CERT/CC no exterior.

## Do outro lado do balcão

Receber bem um aviso é barato e raro. Comece por um arquivo:

```text security.txt
Contact: mailto:seguranca@escola.example
Expires: 2026-11-30T23:59:00Z
Preferred-Languages: pt, en
Policy: https://escola.example/politica-de-divulgacao
```

O campo `Expires` é obrigatório, e o esquecimento dele é um clássico. Confira na esteira:

```py confere.py
from datetime import datetime, timezone

HOJE = datetime(2026, 12, 30, tzinfo=timezone.utc)
campos = dict(l.split(": ", 1) for l in open("security.txt").read().splitlines() if ": " in l)
for c in ("Contact", "Expires"):
    if c not in campos:
        print(f"FALTA {c}, que é obrigatório")
dias = (datetime.fromisoformat(campos["Expires"]) - HOJE).days
print(f"vencido há {-dias} dias: quem lê não sabe se o contato ainda vale" if dias < 0 else f"vale por mais {dias} dias")
```

O resultado:

```text saída
vencido há 30 dias: quem lê não sabe se o contato ainda vale
```

E quando o aviso chegar:

- [ ] responda em até dois dias úteis, nem que seja “recebemos, obrigado”;
- [ ] não ameace. Quem avisou podia ter ficado quieto, ou pior;
- [ ] conte quando consertar;
- [ ] pergunte se a pessoa quer crédito;
- [ ] confira nos registros se alguém **mais** passou por ali.

Uma página de política com “não processaremos quem seguir estas regras” dá segurança aos dois lados. Escreva com ajuda jurídica.

## O que mudou para fabricantes

Desde **11 de setembro de 2026**, quem vende produtos digitais na União Europeia precisa **notificar** as autoridades sobre falhas exploradas ativamente e incidentes graves, pelas regras do *Cyber Resilience Act*. As outras obrigações entram em dezembro de 2027. Empresa brasileira que vende para lá está incluída. Ter um canal de recebimento deixou de ser cortesia.

> [!nao] Não é orientação jurídica
>
> O texto descreve o costume e o cenário no fim de 2026. Na dúvida sobre um caso real, fale com quem entende de direito **antes** de escrever à empresa.

> [!atencao] Faça o teste do estranho
>
> Procure no site da escola como avisar uma falha, fingindo não conhecer ninguém. Se levar mais de um minuto, o próximo aviso irá parar em uma rede social.

## Fontes

- [CISA: processo de divulgação coordenada](https://www.cisa.gov/coordinated-vulnerability-disclosure-process)
- [RFC 9116: security.txt](https://www.rfc-editor.org/rfc/rfc9116)
- [Comissão Europeia: notificação no CRA](https://digital-strategy.ec.europa.eu/en/policies/cra-reporting)
- [CERT.br](https://www.cert.br/)
