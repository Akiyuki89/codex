> [!definicao]
>
> Um **shell** é o programa que recebe comandos. No **shell reverso**, a máquina invadida **abre uma conexão para fora** e entrega esse programa a quem está do outro lado. Quem manda está longe; quem liga é a vítima.

> [!analogia] O interfone que liga para fora
>
> O porteiro não deixa ninguém subir. Só que, lá de dentro, alguém pega o interfone e liga para fora: *pode falar, estou ouvindo, faço o que disser*. Ninguém entrou. O porteiro segue atento à porta. E o interfone, ele nunca pensou em olhar.

```animacao
interfone-para-fora
```

## Por que inverter

Um firewall típico barra conexões que **chegam** e libera as que **saem**, porque o servidor precisa buscar atualizações. A inversão aproveita essa confiança. É a técnica *Command and Scripting Interpreter* do ATT&CK, conversando por um canal de comando e controle.

Não mostro como abrir um. Para a defesa, o que interessa é a **forma** que ele tem quando está rodando.

## A forma

Todo processo nasce com três canais: entrada (0), saída (1) e erros (2). Em um terminal, eles apontam para a tela e o teclado. Em um serviço, para um arquivo ou para nada. Em um shell reverso, apontam para uma **conexão de rede**.

Para ver sem risco, um programa inofensivo, o `sleep`, foi ligado com os canais presos a uma conexão local. Ele não aceita comandos: só dorme. O fiscal procura essa forma:

```py fiscal.py
import os
from pathlib import Path

SHELLS = {"sh", "bash", "dash", "zsh", "python3", "perl", "sleep"}      # sleep só para o ensaio

for p in Path("/proc").iterdir():
    if not p.name.isdigit():
        continue
    try:
        nome = (p / "comm").read_text().strip()
        canais = [os.readlink(p / "fd" / str(n)).split(":")[0] for n in (0, 1)]
    except (FileNotFoundError, PermissionError, ProcessLookupError):
        continue
    if nome not in SHELLS or nome == "python3" and "socket" not in canais:
        continue
    pai = next((l.split()[1] for l in (p / "status").read_text().splitlines() if l.startswith("PPid")), "?")
    dono_pai = Path(f"/proc/{pai}/comm")
    if canais == ["socket", "socket"]:
        print(f"SUSPEITO {nome}: entrada e saída presas à rede, filho de {dono_pai.read_text().strip()}")
    elif nome == "sleep":
        print(f"comum    {nome}: canais em {canais[0]}")
```

O resultado:

```text saída
SUSPEITO sleep: entrada e saída presas à rede, filho de python3
comum    sleep: canais em /dev/null
```

O mesmo programa, duas vezes. O que muda é **onde** os canais estão presos. É um sinal forte, e tem exceções legítimas: alguns serviços entregam a conexão ao programa filho de propósito. A sua lista de exceções será curta.

Um atacante mais cuidadoso põe um intermediário no meio, e os canais viram *pipes* ou um terminal falso. Por isso este fiscal é **um** dos sinais.

## Os outros sinais

| Sinal | Por que chama atenção |
| --- | --- |
| servidor web é pai de um shell | sites não abrem terminais |
| processo com conexão para fora, que nunca teve | servidor tem costumes |
| programa rodando de `/tmp` ou apagado do disco | instalação normal não faz isso |
| conexão longa, com poucos bytes nos dois sentidos | parece alguém digitando |
| `whoami`, `id`, `uname` em sequência | é o reconhecimento de quem chegou |

O primeiro, sozinho, já justifica um alerta. A regra em **Sigma**:

```yaml
title: Servidor web abriu um shell
logsource: { category: process_creation, product: linux }
detection:
  pai: { ParentImage|endswith: ['/nginx', '/php-fpm8.3', '/node', '/java'] }
  filho: { Image|endswith: ['/sh', '/bash', '/dash'] }
  condition: pai and filho
level: high
```

Teste contra os seus sistemas antes. Alguns programas chamam o shell para tarefas normais, como converter imagens. Descobrir isso já vale: é um lugar com risco de [injeção de comandos](/conceitos/injecao-de-comandos).

## Fechar a saída

O conserto mais eficaz é fazer com que o servidor **não possa ligar** para qualquer lugar. Com o nftables, por usuário do serviço:

```text
table inet saida {
  chain output {
    type filter hook output priority 0; policy accept;
    ct state established,related accept
    meta skuid "www-data" ip daddr 10.20.0.7 tcp dport 5432 accept
    meta skuid "www-data" log prefix "saida-www " drop
  }
}
```

O site responde a quem chega e fala com o banco. O resto é registrado e negado. Atualizações saem por outro usuário, para o endereço do espelho.

Dentro do systemd, `IPAddressDeny=any` e `IPAddressAllow=` fazem algo parecido por serviço, e `SystemCallFilter` pode até impedir que ele execute outros programas.

- [ ] Servidor de aplicação com saída por lista.
- [ ] Alerta para saída negada. Ela não deveria acontecer.
- [ ] Regra “web abriu shell” testada e ligada.
- [ ] Contêiner sem shell dentro, quando possível.
- [ ] `/tmp` montado com `noexec`, onde nada quebrar.

## Achei um. E agora?

Não encerre o processo por reflexo. Primeiro **isole** a máquina da rede, guarde a memória e a lista de conexões, e siga o [roteiro de servidor invadido](/conceitos/servidor-web-invadido). O shell é a consequência. A porta por onde ele nasceu continua aberta.

> [!nao] Só um programa que dorme
>
> Nenhum shell foi ligado a uma conexão. O `sleep` entrou na lista para o ensaio. As regras do nftables e do Sigma são exemplos, e não foram aplicadas aqui.

> [!atencao] O teste da saída
>
> Do servidor do site, como o usuário do serviço, tente abrir um endereço qualquer da internet. Se abrir, um shell reverso também abriria.

## Fontes

- [ATT&CK: interpretador de comandos](https://attack.mitre.org/techniques/T1059/)
- [systemd: controle de recursos e rede](https://www.freedesktop.org/software/systemd/man/latest/systemd.resource-control.html)
