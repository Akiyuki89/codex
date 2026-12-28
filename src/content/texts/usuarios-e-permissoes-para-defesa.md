> [!definicao]
>
> No Linux, todo arquivo tem um **dono**, um **grupo** e regras para o resto do mundo. Você já viu [como essas permissões funcionam](/conceitos/permissoes-no-linux). Aqui a pergunta é outra: elas estão **certas**? Defender um Linux começa por saber quem alcança o quê.

> [!analogia] O quadro de chaves da escola
>
> Na secretaria há um **quadro de chaves**. A da cantina fica com a turma da cantina. A do laboratório, com os professores de ciências. Ninguém entrega a chave a cada pessoa: entrega à **turma**. Quem sai da turma devolve o acesso sem ninguém trocar fechadura. O problema aparece quando alguém pendura a chave do cofre do lado de **fora** da porta, “só por hoje”.

```animacao
quadro-de-chaves-cy
```

## Para o Linux, você é um número

O nome é para gente ler. O sistema usa o **UID**, o número do usuário, e o **GID**, o do grupo:

```bash
id ana
id beto
```

```text
uid=1001(ana) gid=1001(ana) groups=1001(ana),1003(caixa)
uid=1002(beto) gid=1002(beto) groups=1002(beto)
```

O **root**, que pode tudo, é o UID `0`. O que faz dele o root é o número, e não o nome. Se aparecer outra conta com o número 0, ela também é root. Confira:

```bash
awk -F: '$3==0{print $1}' /etc/passwd
```

```text
root
```

Uma linha só, como deve ser. Duas linhas pedem investigação na hora.

## Acesso por grupo, na prática

A loja tem um arquivo de caixa. Só a turma do caixa pode ler, e só o root altera:

```bash
sudo groupadd caixa
sudo usermod -aG caixa ana              # a Ana entra na turma
sudo chown -R root:caixa /srv/loja
sudo chmod 750 /srv/loja                # os outros nem entram na pasta
sudo chmod 640 /srv/loja/caixa.txt      # o grupo lê, e não escreve
```

```text ls -l /srv/loja
-rw-r----- 1 root caixa 10 Dec 28 22:11 caixa.txt
```

A Ana lê o arquivo. O Beto, que não é do grupo, recebe `Permission denied`. No dia em que a Ana mudar de setor, basta tirá-la do grupo.

## A ronda das permissões

Quatro buscas acham quase todos os descuidos. Elas só leem, e podem rodar todo mês:

```bash
# 1. arquivos que qualquer pessoa pode alterar
sudo find /srv /etc /home -xdev -type f -perm -o+w

# 2. programas que rodam com o poder do dono (SUID)
sudo find / -xdev -type f -perm -4000

# 3. arquivos sem dono: sobraram de uma conta apagada
sudo find / -xdev \( -nouser -o -nogroup \)

# 4. chaves privadas de SSH que outros conseguem ler
sudo find /home /root -name 'id_*' ! -name '*.pub' -perm /077
```

| Achou | O que pensar |
| --- | --- |
| Arquivo que todos alteram | Alguém usou `777` ou `666`. Troque por grupo |
| SUID | O programa roda como o dono, em geral o root, não importa quem o chame |
| Arquivo sem dono | Se uma conta nova ganhar aquele número, herda o arquivo |
| Chave privada aberta | Considere a chave perdida e gere outra |

Em um Ubuntu 26.04 recém-instalado, a lista de SUID tem poucos nomes, como `passwd`, `su`, `mount` e `chsh`. **Guarde a sua lista** do primeiro dia. Um programa novo ali, sem que ninguém tenha instalado nada, é um dos sinais mais claros de problema.

## Como nascem os arquivos

A **umask** diz o que **tirar** da permissão de cada arquivo novo. Veja a diferença, com o mesmo comando `touch`:

```text
umask 0002  ->  -rw-rw-r--   (qualquer um lê)
umask 0077  ->  -rw-------   (só o dono)
```

Para um serviço que grava dados de clientes, `0077` ou `0027` é um começo melhor. No systemd, a linha é `UMask=0027`.

- [ ] Só o root tem UID 0
- [ ] Cada serviço tem a sua própria conta, sem senha e sem shell
- [ ] Conta de quem saiu foi bloqueada no mesmo dia
- [ ] A lista de SUID foi guardada e é comparada de tempos em tempos

> [!nao] Resolver com chmod 777
>
> Funciona na hora, e por isso é tentador. Mas agora qualquer programa da máquina pode trocar aquele arquivo, inclusive o que o invasor conseguiu rodar. Descubra qual conta precisa do acesso e use um grupo.

> [!atencao] O grupo docker vale por root
>
> Quem está no grupo `docker` pode criar um contêiner que enxerga o disco inteiro da máquina. Na prática, é uma conta de administrador. Trate a lista desse grupo com o mesmo cuidado, ou use o [Docker rootless](/conceitos/docker-rootless).
