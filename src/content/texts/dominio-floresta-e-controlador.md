> [!definicao]
>
> Um **domínio** é uma lista única de pessoas e máquinas. Uma **floresta** é o conjunto de domínios que nasceram ligados. O **controlador de domínio** é o servidor que guarda a lista e confere quem é quem. Para a segurança, a fronteira é a **floresta**.

> [!analogia] As lojas do shopping e a doca nos fundos
>
> Na frente, cada loja tem a sua porta, vitrine e chave. Quem passeia vê lojas separadas. Nos fundos, todas dão para a **mesma doca**, e a doca tem uma chave só. O lojista que cuida da fachada com carinho nunca foi até a doca.

```animacao
doca-do-shopping
```

## As três camadas do mapa

Se as palavras ainda são novas, passe antes pela [base do Active Directory](/conceitos/active-directory-a-base). Em resumo:

```text
floresta escola.example
  domínio escola.example
    controladores DC-01 e DC-02
    OU Secretaria
    OU Laboratório
  domínio polo.escola.example
    controlador DC-11
    OU Polo
```

A escola tem dois domínios. Parece que um problema no polo ficaria no polo. **Não fica.** Os domínios da mesma floresta compartilham partes da configuração, e quem controla totalmente um deles tem caminhos conhecidos para chegar aos outros. A Microsoft trata a floresta, e não o domínio, como fronteira de segurança.

Consequência prática: se dois grupos **não podem** confiar um no outro, precisam de florestas diferentes. Uma OU ou um domínio a mais serve para organizar.

## O que o controlador guarda

- a lista inteira, com a prova da senha de **todas** as contas;
- a chave que assina os [ingressos do Kerberos](/conceitos/kerberos-o-parque-de-diversoes-e-os-ingressos);
- as [GPOs](/conceitos/gpo-regras-para-todos-os-computadores), que mandam em todas as máquinas;
- quase sempre, o DNS da rede.

Portanto, “proteger o controlador” inclui tudo o que **contém** ou **manda** no controlador:

| Também é o domínio | Por quê |
| --- | --- |
| a cópia de segurança dele | tem o mesmo arquivo de senhas |
| o hipervisor que o hospeda | copia o disco sem entrar no Windows |
| o servidor que instala programas nele | roda código com poder total |
| quem administra qualquer um desses | herda tudo |

Existe um tipo de controlador para lugares pouco seguros, o **somente leitura** (RODC). Ele guarda só as senhas que você permitir. Serve para a sala do polo onde a chave fica na portaria.

## Os grupos que mandam

*Domain Admins* é o famoso. Faça a conta com os outros:

```py quem_manda.py
import json

g = json.load(open("grupos.json"))
FORTES = ["Administrators", "Backup Operators", "Account Operators", "Server Operators", "Print Operators", "DnsAdmins"]

def abre(nome, via=()):
    if nome not in g:
        yield nome, via
        return
    for m in g[nome]:
        if m not in via:
            yield from abre(m, via + (nome,))

vistos = {}
for f in FORTES:
    for pessoa, via in abre(f):
        vistos.setdefault(pessoa, via)
print(len(g["Domain Admins"]), "itens em Domain Admins;", len(vistos), "contas com poder sobre o domínio")
for p, via in sorted(vistos.items()):
    print(f"  {p:<14}{' > '.join(via)}")
```

O resultado:

```text saída
2 itens em Domain Admins; 8 contas com poder sobre o domínio
  eva-adm       Administrators > Domain Admins
  fornecedor1   Administrators > Domain Admins > Suporte N3 > Terceiros
  fornecedor2   Administrators > Domain Admins > Suporte N3 > Terceiros
  leo           DnsAdmins
  leo-adm       Administrators > Domain Admins > Suporte N3
  lia           Account Operators > Secretaria TI
  svc-copia     Backup Operators
  svc-impressao Print Operators
```

Dois itens viraram oito contas. Repare nos **fornecedores**, escondidos três grupos abaixo, e na conta de cópia, que pode ler o arquivo de senhas porque é esse o trabalho dela.

Os grupos do tipo *Operators* vêm da década de 1990 e são poderosos demais. A recomendação é mantê-los **vazios** e dar a permissão específica.

## Confiança entre domínios

Uma **confiança** diz: “aceito as pessoas que você reconhecer”. Tem direção. Se a escola confia no polo, as pessoas do **polo** entram na escola.

Quando for ligar com outra instituição:

- [ ] florestas separadas, com confiança em **um** sentido, se bastar;
- [ ] filtro de identidade (*SID filtering*) mantido ligado;
- [ ] **autenticação seletiva**: só nos servidores listados;
- [ ] data para rever. Convênio acaba, confiança fica.

## Perceber

| Evento | Significa |
| --- | --- |
| 4728, 4732, 4756 | entrada em grupo |
| 4706 | confiança nova criada |
| 4741 | conta de computador criada |
| 4742 em um DC | controlador alterado |

Um controlador **novo** que ninguém da equipe criou é sinal máximo.

- [ ] Ao menos dois controladores, atualizados na mesma semana.
- [ ] Nada além do AD e do DNS neles. Serviço de impressão **desligado**.
- [ ] Sem navegar na internet a partir deles.
- [ ] Quem administra hipervisor e cópias entra na conta dos poderosos.

> [!nao] Grupos de mentira
>
> A lista é inventada, e o exame é um programa em Python. Não havia um domínio Windows ligado.

> [!atencao] Conte de novo em seis meses
>
> Guarde a saída com data. Um número que só cresce mostra que ninguém tira acesso, e isso se conserta com [revisão](/conceitos/revisar-acessos-sem-enlouquecer).

## Fontes

- [Microsoft: floresta como fronteira de segurança](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/security-best-practices/best-practices-for-securing-active-directory)
- [Microsoft: contas e grupos privilegiados](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/security-best-practices/appendix-b--privileged-accounts-and-groups-in-active-directory)
