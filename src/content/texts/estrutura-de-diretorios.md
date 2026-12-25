No Linux, tudo parte de um único ponto: a raiz, escrita como `/`.

Diferente do Windows, não existem `C:\` e `D:\`. Outros discos são **montados** em alguma pasta dessa mesma árvore.

```arvore
/
├── etc/     # configurações
├── home/    # pastas dos usuários
├── root/    # pasta do usuário root
├── var/     # dados que mudam: logs, filas, bancos
├── tmp/     # arquivos temporários
├── usr/     # programas e bibliotecas
├── opt/     # programas instalados à parte
├── boot/    # kernel e arquivos de inicialização
├── mnt/     # montagens manuais
├── dev/     # dispositivos
├── proc/    # processos e kernel
├── sys/     # kernel e hardware
└── run/     # estado temporário dos serviços
```

## As que você mais usa

- **`/etc`:** configuração do sistema e dos serviços, como `/etc/ssh/` e `/etc/nginx/`. Vale versionar ou anotar o que você mudar.
- **`/var/log`:** logs em arquivo.
- **`/var/lib`:** dados dos serviços, como os arquivos do PostgreSQL.
- **`/home`:** uma pasta por usuário. O atalho `~` leva para a sua.
- **`/opt`:** bom lugar para a sua aplicação em um servidor.

> [!nao] Apagar coisas em /var/lib para liberar espaço
>
> Ali fica o estado dos serviços. Apagar a pasta errada pode ser o mesmo que apagar o banco de dados.

## Pastas que não estão no disco

`/proc` e `/sys` parecem pastas, mas o kernel monta o conteúdo na hora em que você lê. São chamadas de **pseudo-filesystems**.

```bash
cat /proc/cpuinfo     # processador
cat /proc/meminfo     # memória
cat /proc/1/status    # dados do processo de PID 1
```

Em `/dev` ficam os dispositivos. Três deles aparecem o tempo todo em scripts:

- **`/dev/null`:** descarta tudo o que recebe.
- **`/dev/zero`:** devolve zeros sem parar.
- **`/dev/urandom`:** devolve bytes aleatórios.

## Caminho absoluto e relativo

### Absoluto

Começa em `/` e funciona de qualquer lugar: `/etc/nginx/nginx.conf`.

### Relativo

Depende da pasta em que você está: `config/app.yaml` ou `../logs`.

---

> [!atencao] O /tmp é temporário mesmo
>
> O conteúdo pode sumir ao reiniciar, e em várias distribuições o `/tmp` fica na memória RAM. Não guarde nele nada que precise durar.
