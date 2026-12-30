> [!definicao]
>
> Antes de um teste profissional existem três documentos: o **contrato** (preço, prazo, responsabilidades), o **escopo** (o que será testado, e como) e a **autorização** assinada por quem manda nos sistemas.

> [!analogia] O orçamento do pintor
>
> “Pintar a sala” parece claro até o fim da tarde. O teto entra? Quem arrasta o piano? E a parede que é do vizinho, no corredor? O pintor bom pergunta antes, escreve, e os dois assinam. No dia seguinte, ninguém discute de memória.

```animacao
orcamento-do-pintor
```

## Três papéis, três perguntas

| Papel | Responde |
| --- | --- |
| Contrato | e se algo quebrar? quem paga? a quem pertence o relatório? |
| Escopo | que endereços, que contas, que técnicas, que horário? |
| [Autorização](/conceitos/autorizacao-por-escrito) | quem, com poder para isso, disse sim? |

A autorização você já conhece da Base. Aqui interessam os outros dois.

## Cláusulas que salvam amizades

- **Confidencialidade**, dos dois lados e com prazo.
- **Dados pessoais**: se aparecerem, pare, não copie, avise. Quem é responsável perante a LGPD?
- **Dano acidental**: o que cada um assume. Teste sério tem risco pequeno, e não zero.
- **Falha grave no meio**: avisa em até quantas horas?
- **Destruição**: em quantos dias as anotações e capturas são apagadas, e como se prova.
- **Quem executa**: nomes. Terceirizar sem avisar é quebra de confiança.
- **Reteste** incluído. Sem isso, ninguém volta para conferir.

O texto final é trabalho de quem entende de direito. Leve esta lista para a conversa.

## O que não é seu para autorizar

O portal da escola fica em um provedor, usa um serviço de e-mail e uma empresa de cobrança. Marta pode autorizar o **portal**. Não pode autorizar um teste no provedor nem na cobrança. Os grandes provedores publicam o que o cliente pode testar nos **próprios** recursos e o que é proibido, como negação de serviço. O resto pede permissão da outra empresa, por escrito.

## O escopo que se defende sozinho

O acidente mais comum não é maldade. É um número trocado. Guarde o escopo em um arquivo e faça todo programa seu perguntar a ele antes de agir:

```json escopo.json
{
  "redes": ["10.66.0.0/24"],
  "fora": ["10.66.0.10"],
  "nomes": ["homologacao.portal.example"],
  "janela": ["2027-01-12T08:00", "2027-01-16T18:00"]
}
```

```py escopo.py
import ipaddress
import json
from datetime import datetime

E = json.load(open("escopo.json"))

def pode(alvo, quando):
    inicio, fim = (datetime.fromisoformat(x) for x in E["janela"])
    if not inicio <= quando <= fim:
        return False, "fora da janela"
    if alvo in E["nomes"]:
        return True, "nome na lista"
    try:
        ip = ipaddress.ip_address(alvo)
    except ValueError:
        return False, "nome não listado"
    if alvo in E["fora"]:
        return False, "excluído por escrito"
    if any(ip in ipaddress.ip_network(r) for r in E["redes"]):
        return True, "dentro da rede combinada"
    return False, "endereço não listado"

meio = datetime(2027, 1, 13, 10)
for alvo, q in [("10.66.0.25", meio), ("10.66.0.10", meio), ("10.60.0.25", meio),
                ("homologacao.portal.example", meio), ("portal.example", meio),
                ("10.66.0.25", datetime(2027, 1, 17, 9))]:
    ok, motivo = pode(alvo, q)
    print(f"{'SIGA ' if ok else 'PARE '} {alvo:<28} {motivo}")
```

O resultado:

```text saída
SIGA  10.66.0.25                   dentro da rede combinada
PARE  10.66.0.10                   excluído por escrito
PARE  10.60.0.25                   endereço não listado
SIGA  homologacao.portal.example   nome na lista
PARE  portal.example               nome não listado
PARE  10.66.0.25                   fora da janela
```

O terceiro é o acidente clássico: `10.60` no lugar de `10.66`. O quinto, também. Faltou `homologacao.` e o teste iria para a produção.

Repare na regra de ouro do programa: **o que não está na lista é não**. Nunca o contrário.

## Quando o pedido cresce

“Já que está aí, olha o servidor de e-mail?” Responda que sim, com um acréscimo ao escopo **antes**. Cinco minutos de papel. O arquivo muda, com data e com o nome de quem aprovou.

- [ ] Todo endereço do escopo tem dono confirmado.
- [ ] Exclusões escritas, inclusive as óbvias.
- [ ] Prazo para aviso de falha grave.
- [ ] Data de destruição dos dados na agenda de alguém.

> [!nao] Modelo para conversar
>
> Nada aqui é orientação jurídica. O programa rodou com endereços de laboratório, e só responde sim ou não. Não toca em nenhum deles.

> [!atencao] Leia o escopo em voz alta
>
> Antes de assinar, os dois lados leem juntos, item por item. As dúvidas aparecem na voz, e não no papel.

## Fontes

- [PTES: conversas antes do contrato](https://pentest-standard.readthedocs.io/en/latest/preengagement_interactions.html)
- [AWS: regras para testes de segurança](https://aws.amazon.com/security/penetration-testing/)
