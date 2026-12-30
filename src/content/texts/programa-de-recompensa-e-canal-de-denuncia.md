> [!definicao]
>
> Um **canal de denúncia de falhas** é o caminho oficial para alguém de fora avisar sobre um problema de segurança, com regras claras. Em inglês, a página de regras é a **VDP** (*vulnerability disclosure policy*). Um **programa de recompensa** (*bug bounty*) é o mesmo, com **pagamento**.

> [!analogia] O bilhete no para-brisa
>
> “Seu pneu de trás está murcho.” Alguém gastou dois minutos por você, sem ganhar nada. Imagine que, ao ver a pessoa perto do carro, você grite “ladrão!”. O próximo que notar o pneu murcho vai seguir andando. E o pneu continua murcho.

```animacao
bilhete-no-para-brisa
```

## Se não há canal

A pessoa procura um e-mail e não acha. Escreve para o atendimento, que responde “tente reiniciar o navegador”. Tenta a rede social. Desiste, ou **publica**. A falha era de verdade, e você soube pelo jornal.

## O arquivo

Existe um lugar combinado, na **RFC 9116**: `/.well-known/security.txt`. Só dois campos são obrigatórios, *Contact* e *Expires*:

```text security.txt
Contact: mailto:seguranca@escola.example
Contact: https://escola.example/avisar-falha
Expires: 2027-06-30T23:59:59-03:00
Preferred-Languages: pt, en
Policy: https://escola.example/politica-de-seguranca
Canonical: https://escola.example/.well-known/security.txt
```

A validade existe para o arquivo não apodrecer. Um programa avisa antes de vencer:

```py confere.py
import re
import sys
from datetime import datetime, timedelta, timezone

AGORA = datetime(2026, 12, 30, tzinfo=timezone.utc)
campos = re.findall(r"^([A-Za-z-]+):\s*(.+)$", open(sys.argv[1]).read(), re.M)
nomes = [n.lower() for n, _ in campos]
erros = []

if "contact" not in nomes:
    erros.append("falta Contact")
if nomes.count("expires") != 1:
    erros.append("Expires precisa aparecer uma vez")
else:
    fim = datetime.fromisoformat(dict((n.lower(), v) for n, v in campos)["expires"])
    dias = (fim - AGORA) // timedelta(days=1)
    if dias < 0:
        erros.append(f"venceu há {-dias} dias")
    elif dias < 30:
        erros.append(f"vence em {dias} dias")
for n, v in campos:
    if v.startswith("http://"):
        erros.append(f"{n} sem HTTPS")
print(sys.argv[1], "->", "; ".join(erros) or f"em ordem, vale por mais {dias} dias")
```

```text saída
security.txt -> em ordem, vale por mais 183 dias
antigo.txt -> venceu há 58 dias; Policy sem HTTPS
```

## A política, em uma página

```text politica.md
OBRIGADO POR AVISAR
Pode testar     portal.escola.example e o aplicativo, versão atual, com contas
                criadas por você.
Não pode        derrubar o serviço; ver, guardar ou alterar dados de outras
                pessoas; enganar funcionários; entrar no prédio.
Se topar com dados de alguém, PARE, não copie e nos conte.
Nossa parte     resposta em 3 dias úteis; notícias a cada 15 dias; não
                tomaremos medida legal contra quem seguiu estas regras de
                boa-fé.
Divulgação      combine a data conosco; em geral, até 90 dias.
Prêmio          não pagamos; publicamos seu nome na página de agradecimento,
                se quiser.
```

A promessa de não processar chama-se *safe harbor*, porto seguro. No Brasil, a [lei](/conceitos/etica-e-lei-carolina-dieckmann) pune quem invade **sem autorização**. A sua página é a autorização, e diz até onde ela vai. Peça ao jurídico que revise.

## Chegou o primeiro aviso

| Quando | O quê |
| --- | --- |
| mesmo dia | “Recebemos, obrigado. Número 2026-07.” |
| 3 dias úteis | reproduzimos ou não; a gravidade |
| a cada 15 dias | em que pé está |
| corrigido | “Pode conferir?” e o agradecimento |

Reproduza antes de discordar. Muita falha boa chega mal explicada, em inglês ruim, com arrogância. O assunto é a **falha**.

E há os avisos vazios: um programa automático gerou uma lista de cabeçalhos faltando, e a pessoa pede dinheiro. Um texto pronto e educado resolve: “Obrigado. Isto não mostra impacto. Se conseguir demonstrar um, sem tocar em dados alheios, reabrimos.”

## Quando é extorsão?

“Achei uma falha. Pague, ou publico.” Isso não é pesquisa. Não negocie sozinho: guarde tudo, chame o jurídico e trate como [incidente](/conceitos/resposta-a-incidentes).

## E o prêmio?

Pagar atrai muita gente de uma vez. Só abra quando:

- [ ] o canal gratuito funciona há meses, sem atraso;
- [ ] você já fez o básico: ferramentas e uma avaliação contratada;
- [ ] o time consegue **corrigir** no ritmo em que chega;
- [ ] há verba e tabela de valores por gravidade.

Comece **fechado**, com poucos convidados, em uma plataforma que faz a triagem. Bug bounty não substitui teste contratado: as pessoas procuram o que paga melhor, e não o que falta cobrir.

## Falha em produto dos outros

Se a falha estava em um programa que outras pessoas também usam, ela merece um número [CVE](/conceitos/gestao-de-vulnerabilidades-cve-cvss-e-epss) e um aviso a quem mantém. O [CERT.br](https://www.cert.br/) ajuda a coordenar no Brasil.

> [!nao] O e-mail que ninguém lê
>
> Pior que não ter canal é ter um que cai em uma caixa esquecida. Mande um aviso de teste por mês e conte as horas até a resposta.

> [!atencao] Avise a sua equipe
>
> O atendimento precisa reconhecer um aviso desses e saber para onde mandar. Uma frase no manual: “falou em falha ou invasão? Encaminhe já, não responda”.
