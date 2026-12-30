> [!definicao]
>
> **Enumerar por dentro** é responder, já com uma conta na máquina, o que existe ali: quem sou, quem mais há, o que roda, o que posso ler e o que muda sozinho. O invasor faz isso ao chegar. A defesa faz **antes**.

> [!analogia] O hóspede que não consegue dormir
>
> Três da manhã, casa dos tios. Ele levanta, abre a geladeira, olha a estante, lê o bilhete na porta, repara que a janela da cozinha não fecha direito. Não mexeu em nada. De manhã, conhece a casa melhor que a prima, que mora lá.

```animacao
hospede-sem-sono
```

## As dez perguntas

| Pergunta | Onde olhar |
| --- | --- |
| Quem sou, em que grupos estou? | `id` |
| Que sistema e que versão? | `/etc/os-release`, `uname -r` |
| Quem mais tem conta com shell? | `/etc/passwd` |
| O que posso fazer como administrador? | `sudo -l` |
| O que está rodando, e de quem? | `ps aux` |
| O que escuta só por dentro? | `ss -lntp` |
| Que tarefas rodam sozinhas? | cron e *timers* |
| Que arquivos de configuração leio? | `/etc`, pasta do site |
| Onde consigo gravar? | `find -writable` |
| Há outra máquina conhecida? | `~/.ssh/known_hosts`, `/etc/hosts` |

São comandos comuns de administração. Nenhum é ataque. É por isso que o antivírus não reclama, e que a **quantidade** em pouco tempo importa mais do que cada um.

## O que a máquina conta a qualquer um

Rode como usuário **sem poder**. Aqui, uma pasta montada para o exemplo, com três descuidos plantados:

```bash retrato.sh
r=${1:-/}
echo "[legível por todos e com cara de segredo]"
find "$r" -xdev -type f -perm -o=r \( -name '.env*' -o -name '*.sql' -o -name '*.key' -o -name 'id_*' -o -name '*senha*' \) 2>/dev/null
echo "[gravável por todos]"
find "$r" -xdev -type f -perm -o=w 2>/dev/null
echo "[segredo dentro de arquivo de texto legível]"
grep -rIliE '(senha|secret|token|passw)[A-Z_a-z]*\s*[=:]' "$r" 2>/dev/null
```

```text saída
[legível por todos e com cara de segredo]
srv/backup/banco-2026-12-20.sql
srv/app/.env
[gravável por todos]
srv/cron/limpa.sh
[segredo dentro de arquivo de texto legível]
srv/app/.env
```

A chave do Leo não apareceu: está com permissão `600`. Os outros três são achados reais em muitas empresas:

- o `.env` legível dá a senha do banco a **qualquer** conta;
- a cópia do banco tem tudo o que o banco protege, sem a proteção;
- o script gravável é o assunto do artigo sobre [cron](/conceitos/escalar-privilegios-no-linux-cron-path-e-capabilities).

O conserto dos dois primeiros é uma linha: `chmod 640`, com o grupo do serviço.

## O retrato

Guarde as respostas em um arquivo, com data, **fora** da máquina. Na semana seguinte, compare:

```bash
diff contas-20.txt contas-27.txt
```

```text saída
3a4
> suporte2
```

Quem é `suporte2`? Pode ser alguém novo. A pergunta feita em um dia custa um minuto. Feita em um mês, vira investigação. O [osquery](/conceitos/osquery-perguntar-ao-computador-em-sql) faz isso em muitas máquinas de uma vez.

## Reduzir a conversa

- [ ] Segredos com permissão mínima, ou em um cofre.
- [ ] Um usuário por serviço, sem shell (`/usr/sbin/nologin`).
- [ ] `hidepid=2` no `/proc`, para cada um ver só os próprios processos. Teste antes: alguns monitores precisam de exceção.
- [ ] Cópias de segurança fora do servidor.
- [ ] `HashKnownHosts yes`, para o arquivo de máquinas conhecidas não virar mapa.
- [ ] Histórico do terminal sem senhas digitadas na linha.

## Perceber

Uma pessoa administra em ritmo de gente. Um script de enumeração faz trinta comandos em dois segundos. Regra simples, sobre o registro de execução:

- cinco ou mais comandos de descoberta **diferentes**, na mesma sessão, em um minuto;
- feitos por uma conta de **serviço**, que não deveria digitar nada;
- leitura de `/etc/passwd`, `.env` e chaves por processo do site.

No ATT&CK, é a tática *Discovery*. Há ferramentas públicas que automatizam tudo isso. Use-as nas **suas** máquinas, com autorização, e veja se o seu alerta toca.

> [!nao] Pasta de laboratório
>
> O retrato rodou sobre uma pasta criada para isso, com senha falsa. Em um servidor inteiro, exclua `/proc` e `/sys` e rode fora do horário de pico.

> [!atencao] Entre como o site
>
> Peça para abrir um terminal como o usuário do serviço web e rode as dez perguntas. O que essa conta enxerga é o que uma falha no site entrega.

## Fontes

- [ATT&CK: descoberta](https://attack.mitre.org/tactics/TA0007/)
- [CIS Benchmarks para Linux](https://www.cisecurity.org/cis-benchmarks)
