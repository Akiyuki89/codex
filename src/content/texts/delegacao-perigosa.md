> [!definicao]
>
> **Delegação** é a permissão para um servidor apresentar-se a **outro** servidor em nome da pessoa que o usa. O portal, por exemplo, abre no servidor de arquivos **os** arquivos da Ana, com os direitos **da Ana**.

> [!analogia] A procuração para o despachante
>
> Você assina um papel para ele retirar o documento do carro. Em um modelo, está escrito *retirar o documento da placa tal*. No outro, alguém deixou a linha em branco: *para todos os fins*. Os dois resolvem na terça-feira. Um deles também vende a sua casa.

```animacao
procuracao-em-branco
```

## Os três modelos

| Tipo | O servidor pode agir | Quem decide |
| --- | --- | --- |
| **sem restrição** | por qualquer pessoa, em **qualquer** serviço | o administrador do domínio, uma vez |
| **restrita** | só nos serviços listados | o administrador do domínio |
| **baseada em recurso** (RBCD) | só onde o **destino** aceitou | o dono do destino |

O primeiro nasceu no ano 2000. Quando alguém usa um servidor desses, o **passe do dia** da pessoa fica guardado nele. Se a Eva passar por ali, o passe da Eva fica ali.

E há formas de **convencer** uma máquina a visitar outra. O serviço de impressão, por exemplo, aceita pedidos que fazem um controlador se apresentar a quem pediu. Junte com um servidor sem restrição, e o passe do próprio controlador cai nele. Daí a regra famosa: serviço de impressão **desligado** nos controladores.

## Achar as suas

No PowerShell, com conta comum:

```text PowerShell
Get-ADObject -Filter 'UserAccountControl -band 524288' -Properties UserAccountControl
Get-ADObject -Filter 'msDS-AllowedToDelegateTo -like "*"' -Properties msDS-AllowedToDelegateTo
Get-ADComputer -Filter * -Properties PrincipalsAllowedToDelegateToAccount
```

Uma exportação inventada, avaliada:

```py delega.py
import json

SERVIDORES = {"PORTAL-01", "API-01", "ARQ-01", "ARQ-02", "RELAT-01"}
for d in json.load(open("delega.json")):
    n = "ok"
    if d["tipo"] == "sem":
        n = "ok: controlador usa por projeto" if d.get("controlador") else "TROCAR: procuração em branco"
    elif d["tipo"] == "restrita":
        if any("DC-" in p for p in d["para"]):
            n = "GRAVE: age em nome de outros no CONTROLADOR"
        if d.get("qualquer_protocolo"):
            n += ", sem a pessoa ter entrado de verdade"
    elif not set(d["aceita"]) <= SERVIDORES:
        n = f"INVESTIGAR: aceita {d['aceita'][0]}, uma estação"
    print(f"{d['nome']:<10}{d['tipo']:<10}{n}")
```

O resultado:

```text saída
DC-01     sem       ok: controlador usa por projeto
IMP-OLD   sem       TROCAR: procuração em branco
PORTAL-01 restrita  ok
RELAT-01  restrita  GRAVE: age em nome de outros no CONTROLADOR, sem a pessoa ter entrado de verdade
API-01    recurso   ok
ARQ-02    recurso   INVESTIGAR: aceita PC-DUDA$, uma estação
```

- `IMP-OLD` é o servidor de impressão de 2008, com a opção que o instalador pediu.
- `RELAT-01` faz relatórios e pode agir **no controlador** em nome de qualquer um. Na prática, é o domínio.
- `ARQ-02` aceita procuração de um computador que a **Duda** criou. Alguém mudou o atributo dela. Como a Duda criou um computador? Pela [cota de dez](/conceitos/enumerar-o-dominio), que devia ser zero.

## Consertar

**Trocar uma delegação sem restrição**

```fluxo
Descobrir o serviço que a usa, e para onde vai
Criar a baseada em recurso, no destino, só para ele
Testar com uma pessoa comum
Retirar a opção antiga
Trocar a senha da conta do servidor e reiniciar
```

O último passo limpa os passes que ficaram guardados.

**Proteja quem importa**, mesmo que sobre alguma delegação errada:

- [ ] marcar as contas administrativas como “conta é confidencial e não pode ser delegada”;
- [ ] colocá-las em **Protected Users**, que tem o mesmo efeito e outros;
- [ ] serviço de impressão desligado nos controladores e nos servidores que não imprimem;
- [ ] cota de computadores em zero;
- [ ] revisar quem pode **escrever** nos objetos de computador.

## Um caso recente

O Windows Server 2025 trouxe um tipo novo de conta de serviço, a **dMSA**, que “herda” o papel de uma conta antiga na migração. Em 2025, pesquisadores mostraram que quem pudesse criar uma dMSA em alguma OU conseguia fazê-la herdar de **qualquer** conta. A Microsoft corrigiu em agosto do mesmo ano (CVE-2025-53779).

A lição vale além do caso: quem pode **criar objetos** em uma OU tem mais poder do que parece. Depois de atualizar, revise essas permissões. Os próprios pesquisadores avisaram que partes da técnica continuam úteis a quem já tem controle sobre certas contas.

## Perceber

| Sinal | Evento |
| --- | --- |
| atributo de delegação alterado | 5136 em `msDS-AllowedToActOnBehalfOfOtherIdentity` ou `msDS-AllowedToDelegateTo` |
| conta ganhou delegação sem restrição | 4738 ou 4742, campo de opções |
| computador criado por pessoa comum | 4741 |
| ingresso pedido em nome de outra pessoa | 4769, campo de serviços transitados preenchido |

O primeiro quase nunca acontece em um dia normal. Alerta alto.

No ATT&CK, o tema aparece em alteração de políticas do domínio e em roubo de ingressos. A prática guiada está nas trilhas de Active Directory do Hack The Box.

> [!nao] Exportação inventada
>
> Os comandos do PowerShell não foram executados. A avaliação rodou em Python sobre um arquivo escrito à mão.

> [!atencao] Uma pergunta por servidor
>
> “Este servidor precisa agir em nome de quem, e onde?” Quem não souber responder provavelmente não precisa.

## Fontes

- [Microsoft: delegação restrita do Kerberos](https://learn.microsoft.com/en-us/windows-server/security/kerberos/kerberos-constrained-delegation-overview)
- [Akamai: análise da correção da dMSA](https://www.akamai.com/blog/security-research/badsuccessor-is-dead-analyzing-badsuccessor-patch)
