> [!definicao]
>
> Um **inventário de ativos** é a lista viva do que a organização tem e usa: máquinas, sistemas, contas, serviços contratados e dados, cada um com **dono**. É o primeiro item de quase todo guia de segurança.

> [!analogia] Contar as ovelhas
>
> O pastor conta ao sair e conta ao voltar. Trinta e trinta. Só que uma das trinta é a cabra do vizinho, e uma ovelha ficou presa na cerca. O número bateu, e estava errado. Contar **nomes**, e não cabeças, leva um minuto a mais e muda tudo.

```animacao
contar-as-ovelhas
```

## Por que é o primeiro

Saiu uma falha grave em um modelo de câmera. **Temos?** Sem lista, a resposta leva dias e termina em “acho que não”. Com lista, um minuto.

E tudo depende dela: não se corrige, não se vigia nem se copia uma máquina que ninguém sabe que existe.

## Três fontes que discordam

A rede entrega endereços e anota (DHCP). O antivírus sabe onde está instalado. O patrimônio comprou e etiquetou:

```text dhcp.csv
mac,nome,ultima_vez
aa:01,SEC-01,2026-12-29
aa:02,SEC-02,2026-12-29
aa:03,LAB-07,2026-12-28
aa:09,android-de-alguem,2026-12-29
aa:0c,NVR-CAMERAS,2026-12-29
```

```text antivirus.csv
mac,nome,ultima_vez
aa:01,SEC-01,2026-12-29
aa:03,LAB-07,2026-10-02
aa:05,DIR-01,2026-12-29
```

```text patrimonio.csv
mac,nome,dono
aa:01,SEC-01,Lia
aa:02,SEC-02,Lia
aa:03,LAB-07,Davi
aa:05,DIR-01,Marta
aa:06,SERV-ANTIGO,
```

```py junta.py
import csv

def le(n):
    return {l["mac"]: l for l in csv.DictReader(open(n))}

dhcp, av, pat = le("dhcp.csv"), le("antivirus.csv"), le("patrimonio.csv")
for mac in sorted(dhcp.keys() | av.keys() | pat.keys()):
    nome = (pat.get(mac) or dhcp.get(mac) or av.get(mac))["nome"]
    p = []
    if mac not in pat:
        p.append("na rede e fora do patrimônio")
    elif not pat[mac]["dono"]:
        p.append("sem dono")
    if mac in dhcp and mac not in av:
        p.append("sem antivírus")
    if mac in dhcp and mac in av and av[mac]["ultima_vez"][:7] < dhcp[mac]["ultima_vez"][:7]:
        p.append(f"antivírus calado desde {av[mac]['ultima_vez']}")
    if mac in pat and mac not in dhcp and mac not in av:
        p.append("comprado, e ninguém vê")
    print(f"{nome:<18} {'; '.join(p) or 'ok'}")
```

O resultado:

```text saída
SEC-01             ok
SEC-02             sem antivírus
LAB-07             antivírus calado desde 2026-10-02
DIR-01             ok
SERV-ANTIGO        sem dono; comprado, e ninguém vê
android-de-alguem  na rede e fora do patrimônio; sem antivírus
NVR-CAMERAS        na rede e fora do patrimônio; sem antivírus
```

Cada fonte tinha um ponto cego diferente. O antivírus diria “tudo certo, 3 de 3”. Ele só conhece as máquinas em que está. **LAB-07** é a mais traiçoeira: está ligada e na rede, e a proteção dela parou em outubro.

## O que anotar

Menos campos, preenchidos, ganham de muitos vazios:

| Campo | Por quê |
| --- | --- |
| nome e identificador | para achar |
| **dono** | uma pessoa, e não “TI” |
| para que serve | decide se pode desligar |
| que dado guarda | decide a pressa |
| exposto? | decide a pressa |
| sistema e versão | para as notícias |
| até quando recebe correção | planejar a troca |

## Não são só máquinas

- **serviços na nuvem**, inclusive os pagos no cartão de alguém;
- **contas** de administração e de serviço;
- **domínios** e certificados;
- **fornecedores** que entram à distância;
- **bibliotecas** dos sistemas próprios, a [SBOM](/conceitos/sbom-na-pratica);
- **dados**: onde moram as fichas dos alunos?

O que as áreas contratam sozinhas tem nome, *shadow IT*. Trate com simpatia: em geral, alguém tinha um problema de verdade e resolveu. Pergunte o que faltou, e ofereça um jeito seguro.

## Manter vivo

Inventário feito à mão envelhece em um mês.

- [ ] Coleta automática das três fontes, todo dia.
- [ ] Aviso quando surge algo na rede que não está na lista.
- [ ] Compra e descarte **passam** pela lista.
- [ ] Item sem ser visto há 60 dias vira pergunta.
- [ ] Revisão com os donos, duas vezes por ano.

Uma planilha bem cuidada serve para cinquenta máquinas. Acima disso, há ferramentas livres, como GLPI e Snipe-IT.

E proteja a lista. Ela é o mapa da casa.

> [!nao] Dados inventados
>
> Os endereços de hardware estão encurtados. Celulares modernos usam endereço aleatório, então o DHCP sozinho conta alguns aparelhos mais de uma vez.

> [!atencao] Conte duas vezes
>
> Peça o total de computadores a três áreas diferentes, sem avisar uma da outra. Os três números serão diferentes, e a reunião seguinte se justifica sozinha.

## Fontes

- [CIS Controls: controles 1 e 2](https://www.cisecurity.org/controls/inventory-and-control-of-enterprise-assets)
- [NIST CSF 2.0: gestão de ativos](https://www.nist.gov/cyberframework)
