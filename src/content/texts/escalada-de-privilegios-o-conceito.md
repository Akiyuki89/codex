> [!definicao]
>
> **Escalada de privilégios** é passar de um acesso limitado a um mais poderoso do que o concedido. **Vertical**: conta comum vira administrador. **Horizontal**: uma conta passa a agir como outra do mesmo nível.

> [!analogia] O carimbo do diretor na gaveta aberta
>
> O estagiário não falsificou assinatura nenhuma. O carimbo oficial fica em uma gaveta sem chave, porque “é mais prático”. Quem abre a gaveta autoriza compra, férias e demissão. O problema não está no estagiário. Está na gaveta.

```animacao
carimbo-na-gaveta
```

## Por que é possível

Todo sistema tem coisas que rodam **com poder alto** em nome de gente com poder baixo: instaladores, tarefas noturnas, serviços. Se a pessoa comum consegue **mudar** o que elas executam, herda o poder.

| Causa | Linux | Windows |
| --- | --- | --- |
| script do administrador que outros editam | tarefa do cron com permissão de escrita | tarefa agendada em pasta aberta |
| permissão larga demais | `sudo` sem senha para programa genérico | serviço que usuário comum altera |
| senha à mostra | arquivo de configuração legível | arquivo de resposta de instalação |
| sistema desatualizado | núcleo antigo | atualização pendente |

As três primeiras são **configuração**, e são muito mais comuns do que falhas novas.

## Um auditor pequeno

Procure o que roda como administrador e outros podem escrever. Montei um diretório de exemplo que imita as tarefas do sistema:

```bash auditor.sh
#!/usr/bin/env bash
set -euo pipefail
raiz=${1:?uso: auditor.sh PASTA}

awk '$6 == "root" {print $7}' "$raiz"/cron.d/* | while read -r alvo; do
  modo=$(stat -c '%a' "$raiz$alvo")
  if (( 8#$modo & 8#022 )); then
    echo "GRAVE  $alvo roda como root e outros podem alterar (modo $modo)"
  else
    echo "ok     $alvo (modo $modo)"
  fi
done

awk '/NOPASSWD: ALL/ {print "GRAVE  " $1 " vira root sem senha para qualquer comando"}' "$raiz/sudoers"
```

```text saída
GRAVE  /opt/backup.sh roda como root e outros podem alterar (modo 777)
ok     /opt/limpa.sh (modo 755)
GRAVE  beto vira root sem senha para qualquer comando
```

Os consertos cabem em duas linhas: `chmod 755` com dono `root` no primeiro, e um `sudo` limitado a **um** comando no segundo, como o do Leo.

Confira também a **pasta** onde o script mora. Arquivo protegido em pasta aberta pode ser trocado por outro.

Para algo mais completo, o **Lynis** é um auditor livre que confere centenas de pontos e explica cada um.

## Falhas de programa

Existem, e são sérias: um erro no núcleo ou em um componente com poder alto. A defesa é sem graça e funciona: **atualizar e reiniciar**. Contra o intervalo até a correção, servem os confinamentos, como [AppArmor e SELinux](/conceitos/selinux-e-apparmor-para-defesa), e serviços que não rodam como administrador.

## No seu próprio sistema também

A ideia vale para aplicações. Um aluno que troca `papel=aluno` por `papel=coordenador` em um pedido, e o servidor aceita, escalou privilégio. Aqui o conserto é no código: o papel vem **do servidor**, e nunca do que o navegador mandou.

## Como aparece

- processo de administrador cujo **pai** é um programa de usuário comum;
- conta entrando em grupo poderoso (4728 e 4732 no Windows);
- alteração em arquivo de tarefa ou de serviço;
- uso de `sudo` por quem nunca usou;
- no portal: mudança de papel sem registro de quem aprovou.

```text
type=SYSCALL ... auid=1003 uid=0 comm="sh" key="virou-root"
```

O `auid` guarda **quem entrou**, mesmo depois da troca. É ele que se lê no [auditd](/conceitos/auditd).

## Checklist

- [ ] Nada que roda como root pode ser escrito por outros, nem a pasta.
- [ ] `sudo` por comando, com nome completo do caminho.
- [ ] Nenhuma senha em script ou arquivo legível.
- [ ] Serviços com conta própria, sem poder de administrador.
- [ ] Atualização com reinício conferido.
- [ ] Alerta para novo membro em grupo poderoso.

> [!nao] Pasta de mentira
>
> O auditor rodou em arquivos criados para o exemplo. O artigo não traz técnica para explorar os casos. Para praticar, há salas de escalada de privilégio no TryHackMe.

> [!atencao] Comece pelas tarefas agendadas
>
> `ls -l` em cada script que o cron chama como root. Em servidor antigo, a chance de achar um com permissão larga é grande.

## Fontes

- [ATT&CK: Privilege Escalation](https://attack.mitre.org/tactics/TA0004/)
- [Lynis](https://cisofy.com/lynis/)
