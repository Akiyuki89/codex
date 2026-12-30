> [!definicao]
>
> Nesta **missão** você recebe o retrato de um servidor inventado, monta os **caminhos** possíveis até o administrador e decide a ordem dos consertos. Nada é invadido: o trabalho é de quem defende e precisa escolher.

> [!analogia] O jogo de amarelinha até o céu
>
> Para chegar ao *céu*, pula-se de casa em casa. Apague a casa 3 com o pé, e quem passa pela 3 não chega mais. Só que há crianças que vão pela 4. Antes de apagar qualquer uma, convém olhar o desenho inteiro e achar a casa por onde **todas** passam.

```animacao
amarelinha-ate-o-ceu
```

## O retrato

A Eva herdou o servidor da biblioteca. O levantamento, com os exames deste módulo, trouxe nove fatos:

```text fatos.txt
painel de relatórios na porta 8080, aberto para a internet, senha de fábrica
SSH aberto para a internet, com senha permitida
usuário biblio usa a mesma senha do e-mail
.env do portal legível por todos, com a senha do banco
cópia do banco em /srv/backup, legível por todos
cron do root chama /srv/scripts/limpa.sh
/srv/scripts é gravável pelo grupo biblio
sudo desatualizado, com falha na lista KEV
sem limite de saída para a internet
```

Cada linha, sozinha, parece “algo a melhorar”. **Pare e desenhe**: quais delas se ligam?

## Os caminhos

O programa trata cada fato como uma ponte de um lugar a outro, e lista todas as rotas:

```py caminhos.py
from collections import Counter

PONTES = {  # nome: (de, para, dias de trabalho)
    "fechar o painel 8080": ("internet", "conta portal", 0.2),
    "SSH só por chave": ("internet", "conta biblio", 0.5),
    ".env com permissão 640": ("conta portal", "banco", 0.1),
    "tirar a cópia do banco": ("conta portal", "banco", 0.5),
    "senha única por pessoa": ("banco", "conta biblio", 5),
    "atualizar o sudo (portal)": ("conta portal", "root", 0.3),
    "atualizar o sudo (biblio)": ("conta biblio", "root", 0.3),
    "corrigir /srv/scripts": ("conta biblio", "root", 0.1),
}

def rotas(pontes, onde="internet", feito=()):
    if onde == "root":
        yield feito
        return
    for nome, (de, para, _) in pontes.items():
        if de == onde and nome not in feito:
            yield from rotas(pontes, para, feito + (nome,))

def une(nomes):
    return sum({n.split(" (")[0]: PONTES[n][2] for n in nomes}.values())

if __name__ == "__main__":
    todas = list(rotas(PONTES))
    print(len(todas), "rotas até o root")
    print("mais curta:", " > ".join(min(todas, key=len)))
    for nome, n in Counter(x.split(" (")[0] for r in todas for x in set(r)).most_common():
        print(f"  {n:>2} de {len(todas)}  {nome}")
```

O resultado:

```text saída
7 rotas até o root
mais curta: fechar o painel 8080 > atualizar o sudo (portal)
   5 de 7  fechar o painel 8080
   4 de 7  senha única por pessoa
   4 de 7  atualizar o sudo
   3 de 7  corrigir /srv/scripts
   2 de 7  .env com permissão 640
   2 de 7  tirar a cópia do banco
   2 de 7  SSH só por chave
```

O caminho mais curto tem **dois** passos: o painel esquecido e o `sudo` velho. Ninguém precisou do banco, nem das senhas repetidas.

## Escolher os cortes

Com meio dia de trabalho, o que derruba tudo?

```py cortes.py
from itertools import combinations

from caminhos import PONTES, rotas, une

grupos = {n.split(" (")[0] for n in PONTES}
achou = []
for k in range(1, 5):
    for c in combinations(sorted(grupos), k):
        resto = {n: v for n, v in PONTES.items() if n.split(" (")[0] not in c}
        if not list(rotas(resto)) and not any(set(a) < set(c) for _, a in achou):
            achou.append((une([n for n in PONTES if n.split(" (")[0] in c]), c))
for dias, c in sorted(achou)[:3]:
    print(f"{dias:.1f} dia  {' + '.join(c)}")
```

O resultado:

```text saída
0.4 dia  atualizar o sudo + corrigir /srv/scripts
0.7 dia  SSH só por chave + fechar o painel 8080
1.4 dia  .env com permissão 640 + SSH só por chave + atualizar o sudo + tirar a cópia do banco
```

A primeira opção corta o **fim** do caminho: ninguém vira root. A segunda corta o **começo**: ninguém entra. Qual é a melhor?

**As duas.** Somadas, custam cerca de um dia. Cortar só o fim deixa um estranho com o banco de dados na mão, o que para uma escola já é o pior dia do ano. Cortar só o começo aposta que não existe outra porta que o levantamento perdeu. É a [defesa em profundidade](/conceitos/defesa-em-profundidade) com número.

O programa só conhece o que você contou a ele. O `.env` legível não aparece no topo, e continua errado.

## O plano

**A ordem da Eva**

```fluxo
Hoje: fechar o 8080 e corrigir /srv/scripts
Hoje: procurar sinais de que alguém já usou
Amanhã: atualizar o sudo, SSH por chave
Esta semana: .env, cópia do banco, saída por lista
Este mês: senhas e segundo fator
```

O segundo passo é o que diferencia quem já passou por isso. O painel ficou aberto por meses. Antes de comemorar o conserto, confira as [marcas](/conceitos/persistencia-onde-o-invasor-se-esconde) e os registros. Se houver sinal, isto deixa de ser arrumação e vira [incidente](/conceitos/resposta-a-incidentes).

## Provar

Para cada corte, uma conferência que outra pessoa consegue repetir:

| Corte | Prova |
| --- | --- |
| painel fechado | de fora da rede, a porta não responde |
| scripts | `find /srv/scripts -perm /022` não lista nada |
| sudo | o [registro de mudanças](/conceitos/vulnerabilidade-conhecida-do-cve-ao-laboratorio) cita o CVE |
| SSH | tentativa com senha é recusada |
| saída | o serviço não abre um endereço qualquer |

## E um alarme por elo

- [ ] Porta nova escutando para fora.
- [ ] Entrada por SSH de lugar novo.
- [ ] Conta de serviço abrindo um shell.
- [ ] Mudança em script do root.
- [ ] Saída negada.

Se o próximo descuido abrir uma rota diferente, um deles toca.

## Entregar

Escreva uma página para a Marta: o que podia acontecer, em uma frase; o que foi feito, com data; o que falta e quanto custa. Sem a palavra *root*. Depois, guarde os dois programas: no próximo servidor, só mudam as pontes.

Para fazer o caminho completo, no papel de quem ataca, use as máquinas do TryHackMe e do Hack The Box. Elas foram feitas para isso.

> [!nao] Um servidor que não existe
>
> Os fatos, os dias de trabalho e as ligações são inventados. O resultado depende deles, e outra equipe poderia estimar diferente.

> [!atencao] Troque um número
>
> Mude “SSH só por chave” para três dias e rode de novo. Discutir a planilha com o time é mais útil do que acertar o número.

## Fontes

- [ATT&CK: matriz para Linux](https://attack.mitre.org/matrices/enterprise/linux/)
- [CIS Controls](https://www.cisecurity.org/controls)
