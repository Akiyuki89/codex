> [!definicao]
>
> O **firewall** decide quais **portas** recebem visita. Porta é um número que separa os programas de uma máquina: 22 é o SSH, 80 o HTTP, 443 o HTTPS.

> [!analogia] A portaria e a porta do apartamento
>
> A **portaria** barra na rua quem não tem o que fazer ali. A **porta** do apartamento barra quem passou. As duas juntas, e uma falha não deixa ninguém entrar.

```animacao
portaria-e-porta-vps
```

## 1. No painel

1. Abra o VPS, **Security** e **Firewall**.
2. Clique em **Create firewall** e dê um nome.
3. No menu ao lado, **Edit rules**, crie três regras de **accept**:

| Protocolo | Porta | Origem |
| --- | --- | --- |
| SSH | 22 | Qualquer lugar |
| HTTP | 80 | Qualquer lugar |
| HTTPS | 443 | Qualquer lugar |

4. Clique em **Apply changes**.
5. Volte à lista e **ligue a chave** ao lado do firewall. Sem isso, ele não vale.

## 2. Na máquina

```bash
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
sudo ufw status
```

A primeira linha vem **antes** do `enable`. Ao contrário, você se tranca fora.

## Conferir

O que está ouvindo, e em qual endereço:

```bash
sudo ss -ltnp
```

| Aparece | Quer dizer |
| --- | --- |
| `127.0.0.1:3000` | Só a própria máquina alcança |
| `0.0.0.0:3000` | O mundo alcança, se o firewall deixar |

A API deve aparecer na primeira forma.

## O Docker e o ufw

Uma porta publicada com `-p 5432:5432` fica aberta para o mundo **mesmo com o ufw ligado**. O Docker escreve as regras dele antes. Duas defesas:

- Publique só para dentro: `-p 127.0.0.1:5432:5432`, ou não publique.
- Mantenha o firewall do painel ligado: ele fica fora da máquina, e o Docker não o alcança.

> [!sim] Restrinja o SSH se o seu IP é fixo
>
> No painel, troque a origem da porta 22 para o seu número.

> [!nao] Abrir 5432 para "acessar o banco de casa"
>
> Use um túnel: `ssh -L 5432:127.0.0.1:5432 deploy@203.0.113.10`. O banco aparece no seu computador, e nada fica exposto.

> [!atencao] Site fora do ar logo depois de configurar?
>
> Confira os dois lugares. Uma porta fechada em **um** deles já basta para bloquear.
