> [!definicao]
>
> O **BloodHound** é uma ferramenta que lê as permissões do domínio e desenha um **mapa de setas**: quem controla quem. Defensores usam para achar e cortar os caminhos entre uma conta comum e o controle do domínio.

> [!analogia] O parente que conhece alguém na prefeitura
>
> Você não conhece o prefeito. Mas a sua vizinha é prima do dentista, que joga bola com o motorista, que leva o prefeito todo dia. Ninguém ali fez nada de errado. E, se você precisar, em **três recados** a sua conversa chega ao gabinete.

```animacao
parente-na-prefeitura
```

## As setas

| Seta | Quer dizer |
| --- | --- |
| MemberOf | está no grupo |
| AdminTo | é administrador daquela máquina |
| HasSession | alguém está com a sessão aberta ali |
| ForceChangePassword | pode trocar a senha do outro |
| GenericAll | controle total sobre o objeto |
| WriteDacl, WriteOwner | pode **dar a si mesmo** o controle |
| AddMember | pode pôr gente no grupo |

As quatro últimas são as que ninguém enxerga na tela de usuários e grupos. Foram criadas por um assistente de instalação em 2016 e continuam lá.

## Um mapa pequeno

A ferramenta de verdade guarda um banco de grafos. A ideia cabe em poucas linhas, com um domínio inventado:

```py mapa.py
from collections import Counter, deque

SETAS = [
    ("lia", "Secretaria", "MemberOf"), ("beto", "Cantina", "MemberOf"), ("duda", "Alunos", "MemberOf"), ("bia", "Professores", "MemberOf"),
    ("Secretaria", "Todos da equipe", "MemberOf"), ("Cantina", "Todos da equipe", "MemberOf"), ("Professores", "Todos da equipe", "MemberOf"),
    ("Todos da equipe", "leo", "ForceChangePassword"),
    ("leo", "Suporte", "MemberOf"), ("Suporte", "SEC-02", "AdminTo"), ("Suporte", "ARQ-01", "AdminTo"),
    ("SEC-02", "eva-adm", "HasSession"), ("ARQ-01", "svc-copia", "HasSession"),
    ("svc-copia", "Domain Admins", "WriteDacl"), ("eva-adm", "Domain Admins", "MemberOf"),
]
PESSOAS = ["lia", "beto", "duda", "bia", "leo"]

def caminho(setas, de, para="Domain Admins"):
    fila, visto = deque([(de, [])]), {de}
    while fila:
        no, c = fila.popleft()
        if no == para:
            return c
        for a, b, t in setas:
            if a == no and b not in visto:
                visto.add(b)
                fila.append((b, c + [(t, b)]))

chegam = [p for p in PESSOAS if caminho(SETAS, p)]
print(f"{len(chegam)} de {len(PESSOAS)} pessoas alcançam Domain Admins")
print("lia " + " ".join(f"-[{t}]-> {b}" for t, b in caminho(SETAS, "lia")))
print("\nretirando UMA seta, sobram:")
r = Counter({s: sum(bool(caminho([x for x in SETAS if x != s], p)) for p in PESSOAS) for s in SETAS})
for (a, b, t), n in sorted(r.items(), key=lambda x: x[1])[:4]:
    print(f"  {n} pessoa(s)   {a} -[{t}]-> {b}")
```

O resultado:

```text saída
4 de 5 pessoas alcançam Domain Admins
lia -[MemberOf]-> Secretaria -[MemberOf]-> Todos da equipe -[ForceChangePassword]-> leo -[MemberOf]-> Suporte -[AdminTo]-> SEC-02 -[HasSession]-> eva-adm -[MemberOf]-> Domain Admins

retirando UMA seta, sobram:
  0 pessoa(s)   leo -[MemberOf]-> Suporte
  1 pessoa(s)   Todos da equipe -[ForceChangePassword]-> leo
  3 pessoa(s)   lia -[MemberOf]-> Secretaria
  3 pessoa(s)   beto -[MemberOf]-> Cantina
```

A seta “Todos da equipe pode trocar a senha do leo” é a rua principal. Alguém quis que a equipe pudesse trocar a senha dos **alunos** e aplicou a permissão no lugar errado. Tirá-la custa um minuto. A primeira da lista, que zera tudo, seria tirar o Leo do suporte. Ele trabalha lá: o mapa sugere, e quem decide é você.

Mas o Leo continua chegando sozinho. Para ele, os consertos são outros: a Eva **não** entra na `SEC-02`, e a conta de cópia perde o controle sobre o grupo. São os dois assuntos de [contas em camadas](/conceitos/contas-em-camadas-tiering).

## Por que o mapa muda a conversa

Uma lista de “300 permissões fracas” ninguém resolve. Um mapa responde outra pergunta: **qual delas importa?** As que ficam no caminho de quase todos são os pontos de estrangulamento. Costumam ser poucas.

Duas medidas para acompanhar por mês:

1. quantas pessoas comuns chegam ao topo;
2. quantos passos tem o caminho mais curto.

## Usar com responsabilidade

- [ ] **Autorização escrita.** A coleta parece um ataque, porque é igual à de um.
- [ ] Avisar quem cuida dos alertas. Melhor ainda: ver se eles **percebem**.
- [ ] Baixar da página oficial do projeto.
- [ ] Guardar o resultado como segredo. É o mapa do tesouro. Apague depois.
- [ ] Rodar com conta comum, a partir de uma máquina de administração.

Há uma edição comunitária gratuita e uma paga. Outras ferramentas de auditoria do domínio, como PingCastle e Purple Knight, dão uma nota e uma lista de achados. Usam-se juntas.

## Consertar sem quebrar

**Tirar uma seta**

```fluxo
Descobrir quem criou e para quê
Ligar auditoria naquele objeto por duas semanas
Trocar por uma permissão menor, em OU específica
Retirar a antiga
Rodar o mapa de novo e comparar
```

Há um detalhe que confunde: contas dos grupos poderosos têm as permissões **redefinidas** pelo próprio AD de hora em hora, a partir de um modelo chamado `AdminSDHolder`. Se a seta volta sozinha, o problema está no modelo. E um modelo alterado por estranho é um ótimo esconderijo: vigie.

## Perceber a coleta dos outros

- muitas consultas LDAP em pouco tempo, de uma estação;
- a mesma estação perguntando a **todas** as máquinas quem está conectado;
- os eventos 4798 e 4799 em série.

O segundo sinal é forte. Ninguém faz isso para trabalhar.

> [!nao] Só a ideia
>
> O BloodHound não foi instalado nem executado. O mapa é inventado, e o programa mostra apenas a busca de caminhos.

> [!atencao] Comece pela pergunta
>
> Antes de instalar qualquer coisa, pergunte à equipe: “quem pode trocar a senha da Eva?”. Se a resposta demorar, você já tem o motivo para fazer o mapa.

## Fontes

- [Documentação do BloodHound](https://bloodhound.specterops.io/)
- [Microsoft: contas protegidas e AdminSDHolder](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/security-best-practices/appendix-c--protected-accounts-and-groups-in-active-directory)
