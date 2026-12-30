> [!definicao]
>
> **Persistência** é tudo o que garante a **volta** do invasor: depois de reiniciar, de trocar a senha ou de fechar a falha. O artigo de [caça](/conceitos/cacar-persistencia) mostra como procurar. Este ensina a **prevenir e vigiar**.

> [!analogia] O inquilino que saiu e deixou tudo pronto
>
> Devolveu a chave, com recibo. Também tinha uma cópia com o vizinho, o controle do portão no bolso, o nome no interfone e a conta da internet ainda ligada. O dono trocou a fechadura e dormiu tranquilo. Trocou **uma** coisa, de cinco.

```animacao
inquilino-que-saiu
```

## As cinco famílias

| Família | No Linux | No Windows | Na nuvem |
| --- | --- | --- | --- |
| inicia sozinho | systemd, cron | serviço, tarefa, chave *Run* | função agendada |
| entra junto com alguém | arquivos do shell | pasta Inicializar | regra na caixa de e-mail |
| credencial | chave SSH, conta nova | conta local, bilhete forjado | chave de API, aplicativo autorizado |
| programa trocado | módulo do PAM, biblioteca pré-carregada | DLL, provedor de senha | imagem alterada |
| dentro da aplicação | arquivo no site | o mesmo | variável, gancho de publicação |

O invasor escolhe **duas ou mais**. Uma barulhenta, para ser achada, e outra quieta.

## Vigiar a mudança

São lugares que mudam **pouco**. Isso torna o alarme barato. No Linux, regras do [auditd](/conceitos/auditd), uma por família:

```text persistencia.rules
-w /etc/systemd/system -p wa -k inicia
-w /etc/crontab -p wa -k inicia
-w /etc/cron.d -p wa -k inicia
-w /etc/passwd -p wa -k conta
-w /root/.ssh -p wa -k chave
-w /etc/ssh/sshd_config -p wa -k chave
-w /etc/pam.d -p wa -k senha
-w /etc/ld.so.preload -p wa -k biblioteca
-w /srv/portal/publico -p wa -k site
```

E sem auditd? Um retrato com resumos, comparado depois. Uma pasta imitando um servidor:

```py retrato.py
import hashlib
import json
import sys
from pathlib import Path

VIGIAR = {"inicia": ["etc/systemd/system", "etc/cron.d"], "credencial": ["root/.ssh"], "senha": ["etc/pam.d"], "site": ["srv/portal/publico"]}
raiz, arq = Path("s"), Path("retrato.json")
agora = {}
for familia, pastas in VIGIAR.items():
    for p in pastas:
        for f in sorted((raiz / p).rglob("*")):
            if f.is_file():
                agora[str(f.relative_to(raiz))] = [familia, hashlib.sha256(f.read_bytes()).hexdigest()[:12]]
if sys.argv[1:] == ["guardar"]:
    arq.write_text(json.dumps(agora))
    print(len(agora), "itens guardados")
else:
    antes = json.loads(arq.read_text())
    for f in sorted(antes.keys() | agora.keys()):
        if antes.get(f) != agora.get(f):
            tipo = "NOVO" if f not in antes else "SUMIU" if f not in agora else "MUDOU"
            print(f"{tipo:<6}{(agora.get(f) or antes[f])[0]:<12}{f}")
```

Depois do retrato, três mudanças inofensivas simulam uma semana. Uma é legítima:

```text saída
5 itens guardados
NOVO  inicia      etc/systemd/system/atualiza-fontes.timer
MUDOU credencial  root/.ssh/authorized_keys
MUDOU site        srv/portal/publico/index.html
```

O programa não sabe qual é a legítima. **Você** sabe, se existir um registro de mudanças: a página mudou na publicação de terça. As outras duas não constam em lugar nenhum. Guarde o retrato **fora** do servidor, ou quem mudou os arquivos muda também o retrato.

## Prevenir

- **Imagem em vez de conserto.** Servidor recriado do zero, por receita, a cada publicação. O que alguém deixou nele morre junto.
- **Pastas do sistema só leitura**, como em [fechar os caminhos](/conceitos/fechar-os-caminhos-no-linux). O serviço do site não grava em `/etc`.
- **Chaves SSH em lugar central**, com certificados que vencem, em vez de `authorized_keys` espalhado.
- **Aplicativos de nuvem** só com aprovação.
- **Inicialização segura** ligada, contra o que se esconde antes do sistema.

O primeiro muda o jogo. “Quando este servidor foi recriado?” Se a resposta for “em 2021”, há cinco anos de esconderijo.

## Achei um

**Antes de apagar**

```fluxo
Guardar cópia, com data e dono
Ver o que mais mudou no mesmo dia
Procurar o mesmo item nas outras máquinas
Procurar as outras quatro famílias
Só então erradicar tudo, de uma vez
```

Apagar um avisa o invasor, que usa o outro. A remoção acontece **junta**, com troca de credenciais e [recuperação](/conceitos/erradicar-e-recuperar) a partir de algo limpo.

E a pergunta que decide se o trabalho acabou: *a porta por onde ele entrou foi fechada?*

- [ ] Vigia nas cinco famílias, com alerta.
- [ ] Registro de mudanças que explique cada item.
- [ ] Revisão trimestral de chaves e aplicativos autorizados na nuvem.
- [ ] Servidores recriados ao menos uma vez por trimestre.

> [!nao] Uma pasta que finge ser servidor
>
> As mudanças são textos sem função. As regras do auditd não foram carregadas aqui, porque dependem do núcleo da máquina.

> [!atencao] O teste da equipe
>
> Peça a alguém de confiança que crie um *timer* inofensivo em um servidor de homologação, sem contar qual. Meça em quantas horas vocês percebem.

## Fontes

- [ATT&CK: persistência](https://attack.mitre.org/tactics/TA0003/)
- [Manual do auditctl](https://man7.org/linux/man-pages/man8/auditctl.8.html)
