Quando o log não explica, estas três mostram o que está **de fato** acontecendo.

- **strace:** o que o programa pede ao kernel.
- **lsof:** o que ele tem aberto.
- **tcpdump:** o que passa pela rede.

## strace — o programa não diz por que falha

```bash
strace -f -e trace=openat node app.js 2>&1 | grep ENOENT  # arquivo que falta
sudo strace -f -tt -T -p 920                              # entra em um que já roda
strace -c ls                                              # resumo por chamada
```

- **`-f`:** acompanha threads e filhos.
- **`-tt` e `-T`:** o horário e a duração de cada chamada.
- **`-e trace=`:** filtra. `network` e `file` são grupos prontos.

Dois usos clássicos: descobrir **onde** um programa procura o arquivo de configuração e **em que** um processo travado está parado.

```text Processo parado
connect(12, {sa_family=AF_INET, sin_port=htons(5432),
  sin_addr=inet_addr("10.0.1.20")}, 16) = ...
```

Ele está tentando falar com o PostgreSQL, sem resposta. Não é a aplicação.

> [!atencao] Cuidado em produção
>
> O `strace` pode deixar o processo várias vezes mais lento. Use por poucos segundos e com filtro. Os argumentos também mostram senhas e dados.

## lsof — quem está usando isto?

```bash
sudo lsof -i :3000          # quem usa a porta
sudo lsof -p 920            # tudo que o processo abriu
sudo lsof /var/log/app.log  # quem está com o arquivo aberto
sudo lsof +L1               # apagados que ainda ocupam espaço
```

## tcpdump — o pacote chegou?

```bash
sudo tcpdump -ni any port 3000
sudo tcpdump -ni any host 10.0.1.20 and port 5432 -c 20
sudo tcpdump -ni any port 443 -w captura.pcap    # abra no Wireshark
```

```text Porta fechada
10.0.0.5.53664 > 10.0.1.20.3000: Flags [S]
10.0.1.20.3000 > 10.0.0.5.53664: Flags [R.]
```

- **`[S]` e depois `[S.]`:** pedido e aceite. A conexão está abrindo bem.
- **`[S]` e depois `[R.]`:** recusada. Ninguém ouve na porta.
- **`[S]` repetido, sem resposta:** o pacote some no caminho. Pense em firewall.

> [!sim] Encerra a discussão
>
> "É a rede" ou "é a aplicação"? Capture nos **dois** lados. Se o pacote saiu de um e não chegou ao outro, é a rede.

Capture só o necessário e apague depois: o arquivo pode conter dados de usuários.
