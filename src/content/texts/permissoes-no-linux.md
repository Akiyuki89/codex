Todo arquivo tem um **dono**, um **grupo** e três conjuntos de permissões. O `ls -l` mostra tudo:

```text ls -l
-rwxr-x--- 1 app devs 1200 Nov 8 10:00 deploy.sh
```

```ramos
-rwxr-x---
dono: rwx, lê, escreve e executa
grupo: r-x, lê e executa
outros: ---, nenhum acesso
```

O Linux olha **só um** conjunto: se você é o dono, vale o do dono. Se não é, mas está no grupo, vale o do grupo. Senão, vale o de outros.

## O que cada letra permite

| Letra | Em um arquivo | Em uma pasta |
| --- | --- | --- |
| `r` | Ler o conteúdo | Listar os nomes |
| `w` | Alterar o conteúdo | Criar, renomear e apagar o que há nela |
| `x` | Executar | Entrar e acessar o que há dentro |

Dois efeitos surpreendem quem está começando:

- **Apagar:** depende da permissão na **pasta**, e não no arquivo.
- **Acessar:** exige `x` em **todas** as pastas do caminho.

## chmod — mudar as permissões

Cada letra vale um número, e a soma dá a permissão de cada grupo de pessoas.

```animacao
permissao-em-numeros
```

```bash
chmod 640 config.env      # dono lê e escreve, grupo lê, outros nada
chmod u+x script.sh       # acrescenta execução para o dono
chmod g-w,o= notas.txt    # tira a escrita do grupo e tudo dos outros
```

- **`755`:** programas e pastas públicas.
- **`644`:** arquivos comuns.
- **`700`:** pastas privadas.
- **`600`:** segredos, como chaves e senhas.

> [!nao] chmod 777
>
> Libera leitura, escrita e execução para todo mundo. É o clássico "não sei qual é a permissão correta, então removi a segurança". Descubra **quem** precisa do acesso e ajuste o dono ou o grupo.

## chown — mudar o dono

```bash
sudo chown ana arquivo.txt            # só o dono
sudo chown ana:devs arquivo.txt       # dono e grupo
sudo chown -R app:app /opt/minha-api  # a pasta inteira
sudo chgrp devs arquivo.txt           # só o grupo
```

> [!atencao] Cuidado com o -R
>
> Um `chown -R` no caminho errado, como `/usr`, quebra o sistema. Confira o caminho antes.

Para dar `x` só às pastas, e não aos arquivos, use o `X` maiúsculo: `chmod -R u=rwX,go=rX site/`.

## umask — de onde vem a permissão inicial

A `umask` diz o que **tirar** dos arquivos novos. Com `022`, arquivos nascem `644` e pastas `755`. Com `002`, comum no Ubuntu, nascem `664` e `775`. Arquivos nunca nascem executáveis.
