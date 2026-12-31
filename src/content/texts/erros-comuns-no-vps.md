> [!definicao]
>
> Em um VPS, cada peça tem o **seu log**. Descubra em qual delas o pedido parou e leia só aquele.

> [!analogia] O encanador
>
> A torneira secou. Ele não quebra a parede. Olha o **registro da rua**, depois a caixa, depois o cano da cozinha. Onde a água para, está o defeito.

```animacao
encanador-e-o-cano-vps
```

## O roteiro

```bash
dig +short recados.exemplo.com
curl -I https://recados.exemplo.com
sudo systemctl status nginx --no-pager
curl http://127.0.0.1:3000/saude
pm2 logs recados-api --lines 50
df -h
```

Os dois primeiros, do **seu** computador. Os outros, dentro do VPS.

## Não consigo entrar

| Mensagem no SSH | Causa | Conserto |
| --- | --- | --- |
| `Connection timed out` | Firewall ou IP errado | Confira a porta 22 no painel e no ufw, pelo Web console |
| `Connection refused` | O SSH está desligado | `sudo systemctl status ssh` |
| `Permission denied (publickey)` | Usuário ou chave errada | `ssh -v` mostra qual chave ele tentou |
| `REMOTE HOST IDENTIFICATION HAS CHANGED` | Você reinstalou a máquina, ou é outra máquina | Se foi você: `ssh-keygen -R 203.0.113.10` |

## O site não abre

| Sintoma | Causa | Onde olhar |
| --- | --- | --- |
| Demora e desiste | Porta 80 ou 443 fechada | Os dois firewalls |
| "Welcome to nginx!" | O nome não casou com `server_name` | `sites-enabled`, `nginx -t` e `reload` |
| `502 Bad Gateway` | A API caiu ou está em outra porta | `pm2 ls`, `ss -ltnp` |
| `504 Gateway Time-out` | A API demorou mais de 60 segundos | A consulta lenta |
| `403 Forbidden` | O Nginx não lê a pasta | Site em `/srv`, e não em `/home` |
| `413` | Envio maior que o limite | `client_max_body_size` |
| `404` no F5 | Falta o `try_files` | A configuração do front |
| Certificado vencido | Renovação falhando | `sudo certbot renew --dry-run` |

## A máquina

| Sintoma | Comando | Conserto |
| --- | --- | --- |
| `No space left on device` | `df -h` e `sudo du -xh / --max-depth=2 \| sort -h \| tail` | Logs e imagens antigas do Docker |
| Programa some sem erro | `sudo dmesg \| grep -i "out of memory"` | Falta memória: crie swap ou suba de plano |
| `EADDRINUSE` | `sudo ss -ltnp \| grep 3000` | Há outra cópia ligada |
| Sumiu depois do reinício | `pm2 ls` vazio | Faltou `pm2 save` e `pm2 startup` |

## Criar swap

Em máquina pequena, evita que o build mate o banco:

```bash
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

> [!sim] Mude uma coisa e teste
>
> Anote o que mudou. Se não resolveu, desfaça antes da próxima.

> [!nao] Reiniciar a máquina como primeira tentativa
>
> Às vezes volta, e o motivo some do log junto.

> [!atencao] Trancou-se do lado de fora?
>
> O **Web console** do painel entra sem SSH. Em último caso, o modo de emergência liga outro sistema e deixa os seus arquivos em `/mnt`.
