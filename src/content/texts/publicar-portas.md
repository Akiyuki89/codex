```animacao
caminho-da-porta
```

```bash
docker run -p 8080:80 nginx:alpine             # aberta para toda a rede
docker run -p 127.0.0.1:8080:80 nginx:alpine   # só para esta máquina
docker run -p 127.0.0.1::80 nginx:alpine       # o Docker escolhe a porta
docker run -p 5353:53/udp minha-imagem         # UDP
```

> [!dominio]
>
> **Máquina : container.** O da esquerda é o que você digita no navegador.

Entre containers da mesma rede, **não** precisa publicar. A API fala com `db:5432` direto.

> [!nao] O `ufw` não protege você aqui
>
> O Docker escreve as próprias regras, e o pacote é desviado **antes** de chegar às do `ufw`. Você bloqueia a 5432, o `ufw status` mostra bloqueada, e o banco continua aberto para a internet.

> [!sim] O que fazer em um servidor
>
> Publique só o proxy, nas portas 80 e 443. O que for para uso local, publique em `127.0.0.1`. E mantenha também o firewall do provedor, que fica fora da máquina.

## `port is already allocated`

Alguém já usa a porta. Descubra quem:

```bash
docker ps --filter publish=8080
sudo ss -tlnp | grep :8080
```

Troque só o número da esquerda: `-p 8081:80`.

> [!atencao] Publiquei, e mesmo assim não abre
>
> A aplicação pode estar escutando em `127.0.0.1` **dentro** do container. Ela precisa escutar em `0.0.0.0`.
