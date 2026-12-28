> [!definicao]
>
> **SELinux** e **AppArmor** são travas extras do Linux. A permissão comum pergunta “esta **pessoa** pode?”. A trava extra pergunta também “este **programa** deveria fazer isso?”. A trilha de Linux traz [o resumo dos dois](/conceitos/selinux-e-apparmor). Aqui, o foco é ler e escrever a regra. A regra é do sistema, e nem o dono do arquivo nem o root passam por cima dela sem mudar a regra.

> [!analogia] O trem e o trilho
>
> O maquinista é habilitado, conhece o trem e tem a chave. Mesmo assim, o trem só vai aonde há **trilho**. Ele não vira na sua rua, nem que o maquinista queira, nem que alguém tome a cabine. O trilho foi posto antes, por outra equipe. Um programa com perfil é um trem: faz bem o caminho dele, e não tem como fazer outro.

```animacao
trem-no-trilho-cy
```

## O problema que elas resolvem

O servidor web roda com a conta `www-data`. Essa conta consegue ler muita coisa: configurações, listas, arquivos deixados abertos. Se alguém dominar o servidor web por um defeito, lê tudo isso também.

Com um perfil, está escrito que **este programa** lê a pasta do site e escreve no log dele. O resto é negado, mesmo que a permissão comum deixasse.

## Os dois, lado a lado

| | AppArmor | SELinux |
| --- | --- | --- |
| Onde vem ligado | Ubuntu, Debian, openSUSE | Red Hat, Fedora, Android |
| Como reconhece um arquivo | Pelo **caminho**: `/srv/loja/**` | Por uma **etiqueta** colada nele |
| Para começar | Perfil curto, fácil de ler | Regras prontas e extensas |
| Mover um arquivo | Muda a regra que vale | A etiqueta pode ir junto e ficar errada |

Não se escolhe pelo gosto: use o que veio com a sua distribuição.

## Os modos

| Modo | AppArmor | SELinux |
| --- | --- | --- |
| Barra e anota | `enforce` | `enforcing` |
| Só anota | `complain` | `permissive` |
| Desligado | sem perfil | `disabled` |

O modo que só anota serve para **testar**. Você liga, usa o programa por alguns dias e lê o que teria sido barrado.

## No Ubuntu: AppArmor

```bash
sudo aa-status                              # quais perfis valem e em qual modo
sudo aa-complain /etc/apparmor.d/loja       # só avisar
sudo aa-enforce /etc/apparmor.d/loja        # barrar
sudo journalctl -k | grep 'apparmor="DENIED"'
```

Os dois `aa-` do meio vêm no pacote `apparmor-utils`. Um perfil curto, para o servidor da nossa loja:

```text /etc/apparmor.d/loja
abi <abi/5.0>,
include <tunables/global>

profile loja /opt/loja/servidor {
  include <abstractions/base>
  include <abstractions/nameservice>

  network inet stream,

  /opt/loja/** r,
  /var/lib/loja/** rw,
  /var/log/loja/*.log w,
}
```

Leia de baixo para cima: escreve no log, lê e escreve nos dados, lê o próprio programa, usa a rede. O que não está escrito é negado. As duas linhas de `abstractions` trazem o que quase todo programa precisa.

## No Red Hat e no Fedora: SELinux

```bash
getenforce                                  # Enforcing, Permissive ou Disabled
ls -Z /var/www/html                         # mostra a etiqueta de cada arquivo
sudo ausearch -m AVC -ts recent             # o que foi negado
sudo restorecon -Rv /var/www/html           # devolve a etiqueta certa
```

O caso mais comum: você cria a página na sua pasta e a **move** para o site. A permissão está certa, e o servidor responde “proibido”. A etiqueta ficou a da sua pasta. O `restorecon` resolve em um segundo.

## Quando algo é negado

```fluxo
A permissão comum está certa? Confira com ls -l
O log mostra DENIED (AppArmor) ou AVC (SELinux)?
O pedido faz sentido para esse programa?
Se faz, ajuste a regra só naquele ponto
Se não faz, a trava acabou de trabalhar: investigue
```

> [!nao] Desligar “porque atrapalha”
>
> É o conselho mais repetido em fóruns. A trava barrou **um** pedido, e a resposta foi tirar a proteção de **todos** os programas. Leia a linha do log: quase sempre o conserto cabe em uma linha.

> [!atencao] O contêiner já usa isso
>
> Em máquinas com AppArmor ou SELinux, o Docker e o Podman aplicam um perfil padrão a cada contêiner. É uma das paredes que separam o contêiner da máquina. Rodar com `--privileged` tira essa parede, e por isso deve ser raro.
