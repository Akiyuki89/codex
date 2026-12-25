Você não precisa administrar servidores. Precisa entender **onde o seu código roda**, para não travar quando o problema está fora dele.

## O essencial

- **Terminal:** navegar, filtrar logs e usar pipes sem consultar nada.
- **Processos:** sinais, código de saída e encerramento limpo.
- **Portas:** `ss`, `curl` e a diferença entre `127.0.0.1` e `0.0.0.0`.
- **Permissões:** entender um `EACCES` sem usar `777`.
- **Logs:** `journalctl` e logs estruturados.
- **Contêineres:** o que é um namespace, um cgroup e um `OOMKilled`.

## O que diferencia

- **Descritores:** reconhecer um vazamento de conexões.
- **Memória:** diferenciar o heap da linguagem do RSS e do limite do contêiner.
- **`strace`:** descobrir o que um processo travado espera.
- **Rede:** ler um `tcpdump` simples e o tempo de cada etapa de uma requisição.

## Pode ficar para depois

LVM, RAID, módulos do kernel, SELinux a fundo e cluster.

> [!sim] Um projeto que junta tudo
>
> Suba a sua API em uma VM pequena, sem Docker: systemd, nginx, HTTPS, firewall e backup do banco. Depois, derrube cada peça de propósito e conserte.

## Perguntas para se testar

1. Sua API recebe SIGTERM no meio de uma requisição. O que acontece?
2. O serviço responde em `localhost` e não de fora. Quais são as três primeiras verificações?
3. O contêiner reinicia com código 137. Por onde você começa?
