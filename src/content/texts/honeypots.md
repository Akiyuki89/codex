> [!definicao]
>
> Um **honeypot** é um recurso **falso** colocado para ser tocado por quem não deveria estar ali. Como ninguém tem motivo legítimo para usá-lo, qualquer contato é um **sinal forte**.

> [!analogia] O sininho na gaveta vazia
>
> Alguém anda mexendo nas gavetas do **quarto**. A Nina pega uma gaveta que ninguém usa, escreve “doces” na frente e prende um **sininho** dentro. Quem mora ali sabe que a gaveta é vazia. No meio da tarde, *plim*. Ela não precisa vigiar **todas** as gavetas. E não perde nenhum doce, porque lá **não havia** nenhum.

```animacao
sininho-na-gaveta-cy
```

## Uma porta que só anota

Este programa abre uma porta que ninguém deveria usar. Não conversa, não oferece nada: registra e desliga.

```py isca.py
import json
import socket
from datetime import datetime, timezone

with socket.create_server(("127.0.0.1", 2222)) as porta:
    porta.settimeout(6)
    try:
        while True:
            conexao, origem = porta.accept()
            conexao.close()  # nada a oferecer: só anota e desliga
            print(json.dumps({
                "hora": datetime.now(timezone.utc).isoformat(timespec="seconds"),
                "alerta": "ninguém deveria tocar nesta porta",
                "origem": origem[0], "porta": 2222}, ensure_ascii=False), flush=True)
    except TimeoutError:
        print("fim do turno")
```

Tocamos nela uma vez, na mesma máquina:

```text saída
{"hora": "2026-12-29T03:49:49+00:00", "alerta": "ninguém deveria tocar nesta porta", "origem": "127.0.0.1", "porta": 2222}
fim do turno
```

Dentro de uma rede interna, essa linha vale mais do que mil alertas do firewall da rua.

## Iscas que custam cinco minutos

| Isca | Onde | O que o toque diz |
| --- | --- | --- |
| **Conta** “backup-admin”, bloqueada | Diretório | Alguém está experimentando contas |
| **Arquivo** “senhas-2026.xlsx” | Pasta compartilhada | Alguém está bisbilhotando |
| **Chave de nuvem** sem permissão nenhuma | Um repositório interno | O repositório vazou |
| **Registro** de um aluno que não existe | Banco | Alguém leu a tabela inteira |
| **Porta** que não serve para nada | Rede de servidores | Uma máquina está explorando a rede |

A última linha do banco é ótima: se o “aluno” Teobaldo Quintanilha aparecer em uma lista na internet, você sabe **de onde** ela saiu.

## Quanto realismo?

| | Isca simples | Sistema falso completo |
| --- | --- | --- |
| Trabalho | Minutos | Semanas, e manutenção |
| Risco | Quase nenhum | Pode ser **dominado** e usado contra outros |
| Ensina | Que alguém entrou | Como a pessoa age |
| Para quem | **Todo mundo** | Pesquisa e equipes grandes |

## Para não virar problema

- [ ] Nenhum dado, senha ou certificado de verdade
- [ ] Sem caminho dele para outras máquinas
- [ ] O alerta vai para a fila certa, com um [playbook](/conceitos/runbooks-e-playbooks-de-seguranca)
- [ ] A equipe de TI sabe que existe, e poucos sabem **onde**
- [ ] O antivírus e o inventário não disparam a isca toda noite

O que faz disparar sem querer é ferramenta da própria casa. Ajuste nas primeiras semanas.

> [!nao] Expor um sistema falso na internet para “ver quem vem”
>
> Vem todo mundo, sem parar, e você ganha um alvo para manter. Se for invadido, ataca terceiros a partir do seu endereço. Para começar, ponha iscas **por dentro**.

> [!atencao] Privacidade e lei continuam valendo
>
> O registro pode conter dados de pessoas, como o endereço de um funcionário curioso. Guarde pouco, por pouco tempo, e use para segurança. Nada de contra-ataque: revidar também é invasão.
