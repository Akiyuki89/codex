> [!definicao]
>
> Um **servidor que se cuida** é preparado por programas, e não por lembrança. Ele reinicia o que caiu, limita o que exagera, guarda cópias que **comprovadamente voltam** e só chama uma pessoa quando precisa dela.

> [!analogia] O faxineiro e o caderno
>
> Seu Tonho cuidou do prédio por vinte anos. Sabia qual registro fechar e onde a chave ficava. Quando se aposentou, **ninguém mais sabia**. O prédio vizinho tinha um caderno: cada tarefa, com a hora e o jeito. Trocou de zelador numa segunda-feira, e o portão abriu às seis. Os scripts são esse caderno.

```animacao
caderno-do-zelador-linux
```

## O que vamos cuidar

O morador do prédio é um **mural de recados do bairro**: um programa pequeno em Python, com banco SQLite e uma pasta de fotos. Ele cabe em menos de 80 linhas. O projeto é tudo o que existe **em volta** dele.

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Servidor feito à mão | Ninguém consegue montar outro igual | Scripts que podem rodar de novo sem medo |
| Serviço que devora | Um defeito derruba a máquina inteira | Limites de memória, tarefas e acesso no systemd |
| Cópia que não volta | O arquivo existe, e está quebrado | Toda semana, um ensaio da volta |
| Disco cheio | O banco para no sábado à noite | Uma ronda que avisa antes, uma vez só |
| Porta aberta | Alguém adivinha a senha do SSH | Só chave, só o grupo certo, com volta automática |

## As pastas

```arvore
zelador/
├── servidor.conf  # o que muda de um servidor para outro
├── instalar.sh  # encaixa as peças, na ordem
├── lib/
│   ├── regras.sh  # decisões, sem tocar em nada
│   └── sistema.sh  # as únicas mãos que mudam o servidor
├── passos/  # base, SSH, serviço e rotinas
├── base/  # atualizações e diário
├── ssh/
├── chaves/  # chaves públicas de quem administra
├── app/
│   └── recados.py
├── systemd/  # serviços e horários
├── bin/  # copiar, restaurar, vigiar, avisar, raio-x
├── testes/
├── medir/
└── laboratorio/  # um Debian para treinar
```

São os valores que você troca no seu servidor:

```text servidor.conf
# Tudo o que muda de um servidor para outro mora aqui.
PORTA=8080
DADOS=/var/lib/recados
COPIAS=/var/backups/recados
REMOTO=
ADMIN=ana
MANTER_DIAS=7
MANTER_SEMANAS=4
MANTER_MESES=6
DISCO_ATENCAO=80
DISCO_CRITICO=90
AVISO_URL=
```

## Um servidor de treino

Não treine num servidor de verdade. Este Debian 13 roda num contêiner, com systemd e SSH funcionando:

```dockerfile laboratorio/Dockerfile
# Um Debian com systemd, para treinar sem arriscar um servidor de verdade.
FROM debian:13-slim
RUN apt-get update \
 && apt-get install -y --no-install-recommends systemd systemd-sysv dbus openssh-server openssh-client \
      sshpass shellcheck procps ca-certificates
STOPSIGNAL SIGRTMIN+3
CMD ["/sbin/init"]
```

```bash laboratorio/abrir.sh
#!/usr/bin/env bash
# Recria o servidor de treino e copia o projeto para dentro dele.
set -euo pipefail
cd "$(dirname "$0")/.."
nome=${NOME:-servidor-de-treino}
docker build -q --label codex=lab -t "$nome" laboratorio
docker rm -f "$nome" 2>/dev/null || true
docker run -d --name "$nome" --label codex=lab --memory 1g --cpuset-cpus 0,1 \
  --cgroupns private --security-opt writable-cgroups=true --cap-add SYS_ADMIN \
  --tmpfs /run --tmpfs /run/lock --tmpfs /tmp \
  --tmpfs /var/lib/recados:size=64m "$nome"
[[ -f chaves/ana ]] || ssh-keygen -q -t ed25519 -N '' -C ana -f chaves/ana
docker cp . "$nome:/zelador"
until docker exec "$nome" systemctl is-active -q multi-user.target; do sleep 1; done
```

O `SYS_ADMIN` existe para o systemd conseguir montar o isolamento de arquivos **dentro** do contêiner. É aceitável num treino descartável e uma má ideia num contêiner de produção. A pasta `/var/lib/recados` ganha um disco de brinquedo de 64 MB, para podermos enchê-lo sem dó.

```bash
laboratorio/abrir.sh
docker exec -it servidor-de-treino bash
cd /zelador && ./instalar.sh
```

O final da primeira e o da segunda execução, na nossa máquina:

```text
  mudou: zelador-vigiar.timer ligado
Pronto: 26 mudanças.
Pronto: nada mudou.
```

A primeira levou cerca de 8 segundos, quase todos baixando pacotes. A segunda levou **0,07 segundo**.

## Aonde queremos chegar

| Situação | Jeito comum | Este projeto |
| --- | --- | --- |
| Copiar o banco enquanto alguém grava | 14 de 100 cópias estragadas | Nenhuma |
| Espaço de sete dias de cópia | 290 MB | 69 MB |
| Mural com um vizinho barulhento (p99) | 25,6 ms | 6,9 ms |

[No artigo de desempenho](/conceitos/zelador-com-linux-desempenho) estão os programas que mediram isso.

> [!nao] Colar comandos da internet num servidor vivo
>
> Funciona uma vez, e ninguém sabe o que ficou. Se a mudança merece ser feita, ela merece uma linha no script. Assim ela também existe no próximo servidor.

> [!atencao] E o Ansible?
>
> Para um ou dois servidores, bash resolve, e você entende cada linha. Com dez, o esforço de manter estas funções passa a ser maior que o de aprender [Ansible](/tecnologias/ansible), que já traz prontas a ideia de “só mude se for diferente” e a de falar com muitas máquinas.
