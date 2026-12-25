O SSH também copia arquivos e leva conexões de outros programas.

## Copiar arquivos

```bash
scp relatorio.csv prod-api:/tmp/     # envia
scp prod-api:/var/log/app.log .      # traz
sftp prod-api                        # navega e copia de forma interativa
```

## rsync — só o que mudou

Para pastas, prefira o `rsync`. Ele compara os dois lados e envia apenas a diferença.

```bash
rsync -avz dist/ prod-api:/srv/app/
```

- **`-a`:** preserva permissões, datas e links.
- **`-v`:** mostra o que fez.
- **`-z`:** comprime no caminho.
- **`-n`:** só simula.

> [!atencao] A barra no final muda tudo
>
> `dist/` copia o **conteúdo** da pasta. `dist`, sem a barra, copia a **própria pasta** para dentro do destino.

> [!nao] --delete sem simular
>
> O `--delete` apaga no destino o que não existe na origem. Com a origem errada, ele esvazia o servidor. Rode antes com `-n`:
>
> `rsync -avzn --delete dist/ prod-api:/srv/app/`

## Túnel local — acessar o que é privado

O banco só aceita conexões da rede interna. Com um túnel, uma porta da **sua** máquina leva até ele, passando pelo servidor.

```animacao
tunel-ssh
```

```bash
ssh -N -L 5433:db.interno:5432 bastion
```

Leia assim: a porta `5433` daqui leva ao `db.interno:5432`, visto a partir do `bastion`. O `-N` diz para não abrir um shell. Em outro terminal:

```bash
psql -h localhost -p 5433 -U ana loja
```

O banco não fica público. O túnel existe só enquanto a sessão estiver aberta.

## Outros sentidos

- **`-R`:** o contrário. Uma porta do servidor leva até a sua máquina.
- **`-D 1080`:** cria um proxy SOCKS, útil para navegar pela rede do servidor.

> [!sim] Sem porta 22 aberta
>
> Na AWS, o Session Manager abre shell e túnel sem expor o SSH na internet, com registro de quem entrou.
