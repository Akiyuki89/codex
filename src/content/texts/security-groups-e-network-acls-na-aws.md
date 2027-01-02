> [!definicao]
>
> **Security group** é o filtro de cada placa de rede: uma lista do que **pode** entrar e sair. **Network ACL** é o filtro da sub-rede inteira, com regras numeradas de permitir e de negar. O primeiro lembra das conversas. O segundo julga cada pacote como se fosse o primeiro.

> [!analogia] O segurança da loja e a cancela da rua
>
> O segurança da loja tem uma lista de quem entra, e **lembra do seu rosto**: quem entrou pode sair sem mostrar nada. A cancela da rua não lembra. Ela confere o papel na entrada e confere outro papel na saída. Quem esquece o papel de saída fica preso lá dentro.

```animacao
seguranca-e-cancela-aws
```

## Lado a lado

| | Security group | Network ACL |
| --- | --- | --- |
| Onde fica | Na [placa de rede](/conceitos/interfaces-de-rede-eni-na-aws) | Na sub-rede |
| Lembra da conversa | Sim (*stateful*) | Não (*stateless*) |
| Regras | Só permitir | Permitir e negar |
| Ordem | Não há: vale se alguma permitir | Pelo número, e a primeira que serve decide |
| Ao nascer | Nada entra, tudo sai | A padrão deixa tudo. A que você cria nega tudo |
| Quem pode ser citado | Endereço, outro grupo, lista de prefixos | Só endereço |
| Vale dentro da mesma sub-rede | Sim | Não |

## Um grupo por papel

A regra que mais poupa manutenção: **cite grupos, e não endereços**. Servidor nasce e morre, e o endereço muda. O papel não.

**Quem aceita quem**

```fluxo
quitanda-alb | aceita 443 do mundo
quitanda-app | aceita 3000 só de quem está em quitanda-alb
quitanda-banco | aceita 5432 só de quem está em quitanda-app
```

```bash
SG_APP=$(aws ec2 create-security-group --vpc-id $VPC --group-name quitanda-app \
  --description "Programa dos pedidos" --query GroupId --output text)
SG_BANCO=$(aws ec2 create-security-group --vpc-id $VPC --group-name quitanda-banco \
  --description "Banco dos pedidos" --query GroupId --output text)

aws ec2 authorize-security-group-ingress --group-id $SG_BANCO \
  --protocol tcp --port 5432 --source-group $SG_APP \
  --query 'SecurityGroupRules[0].{Porta:FromPort,AceitaDoGrupo:ReferencedGroupInfo.GroupId,Entrada:!IsEgress}'
```

```json
{
    "Porta": 5432,
    "AceitaDoGrupo": "sg-a33d78f0310809906",
    "Entrada": true
}
```

Subiram dez servidores novos no grupo `quitanda-app`? Os dez já alcançam o banco. As saídas vêm de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).

Repetir a regra não estraga nada, só responde `InvalidPermission.Duplicate`.

## Por que a ACL prende a resposta

Quando o programa chama o banco, ele usa uma porta de retorno sorteada, chamada **efêmera**. No Linux, entre 32768 e 60999. Outros sistemas usam faixas diferentes, então a recomendação é liberar de **1024 a 65535**. Este simulador mostra os dois filtros diante da mesma conversa:

```py filtros.py
class Grupo:
    def __init__(self, entra): self.entra, self.conversas = entra, set()
    def chega(self, quem, porta):
        ok = porta in self.entra
        if ok: self.conversas.add(quem)
        return ok
    def responde(self, quem): return quem in self.conversas

class Acl:
    def __init__(self, entra, sai): self.regras = {"entra": sorted(entra), "sai": sorted(sai)}
    def julga(self, lado, porta):
        for numero, de, ate, acao in self.regras[lado]:
            if de <= porta <= ate: return acao == "permitir"
        return False  # a regra * do fim: nega

cliente = ("10.20.16.9", 49812)
g = Grupo(entra={5432})
print("grupo: entra 5432?", g.chega(cliente, 5432), "| responde?", g.responde(cliente))

errada = Acl([(100, 5432, 5432, "permitir")], [(100, 5432, 5432, "permitir")])
certa = Acl([(100, 5432, 5432, "permitir")], [(100, 1024, 65535, "permitir")])
for nome, a in [("ACL errada", errada), ("ACL certa", certa)]:
    print(f"{nome}: entra 5432? {a.julga('entra', 5432)} | resposta sai para a 49812? {a.julga('sai', 49812)}")

ordem = Acl([(100, 0, 65535, "permitir"), (200, 22, 22, "negar")], [])
print("negar no 200, depois do permitir no 100. A 22 entra?", ordem.julga("entra", 22))
```

```bash
python3 filtros.py
```

```text saída
grupo: entra 5432? True | responde? True
ACL errada: entra 5432? True | resposta sai para a 49812? False
ACL certa: entra 5432? True | resposta sai para a 49812? True
negar no 200, depois do permitir no 100. A 22 entra? True
```

A última linha mostra o outro tropeço: a negação só funciona com número **menor** que o da permissão.

## Para que serve a ACL, então

O security group não sabe negar. Se um endereço está atacando, só a ACL (ou o [WAF](/conceitos/aws-waf), melhor para sites) o barra:

```bash
ACL=$(aws ec2 describe-network-acls --filters Name=vpc-id,Values=$VPC --query 'NetworkAcls[0].NetworkAclId' --output text)
aws ec2 create-network-acl-entry --network-acl-id $ACL --ingress --rule-number 50 \
  --protocol -1 --cidr-block 198.51.100.0/24 --rule-action deny

aws ec2 describe-network-acls --network-acl-ids $ACL --output text \
  --query 'NetworkAcls[0].Entries[?!Egress].[RuleNumber,CidrBlock,RuleAction]'
```

```text saída
100	0.0.0.0/0	allow
32767	0.0.0.0/0	deny
50	198.51.100.0/24	deny
```

A regra 32767 é o `*` do console: o que sobrou é negado.

## Números

Cada grupo aceita **60 regras de entrada e 60 de saída**, e cada placa, 5 grupos. IPv4 e IPv6 contam separado. Precisando de mais, peça aumento: o teto é de mil regras por placa. Desde 2026 dá para definir `MaxRules` por grupo, e ter um com 200 sem aumentar todos. Uma ACL tem 20 regras de cada lado, até 40.

Os dois são de graça.

## O erro que a internet inteira procura

Porta 22 (SSH), 3389 (Windows) ou 5432 (banco) aberta para `0.0.0.0/0`. Robôs varrem a internet toda em minutos. Este comando acha os grupos assim:

```bash
aws ec2 describe-security-group-rules --output text \
  --query 'SecurityGroupRules[?!IsEgress && CidrIpv4==`"0.0.0.0/0"` && FromPort!=`443` && FromPort!=`80`].[GroupId,FromPort]'
```

Para entrar num servidor, use o [Session Manager](/conceitos/conectar-com-session-manager-no-ec2): não precisa de porta aberta nenhuma.

> [!nao] Mudou a regra, e a conversa antiga continua
>
> Tirar uma permissão não derruba, na hora, as conexões que o grupo já acompanha. Para cortar já, use uma ACL que negue, ou reinicie o programa.

> [!atencao] Saída também é defesa
>
> Todo grupo nasce com a saída liberada para o mundo. No do banco, apague essa regra. Um invasor que chega lá e não consegue mandar nada para fora levou muito pouco.
