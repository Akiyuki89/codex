> [!definicao]
>
> No Linux, cada arquivo tem um **dono**, um **grupo** e três permissões: ler, escrever e executar. O PHP roda como um usuário do sistema, em geral `www-data`, e só faz o que esse usuário pode.

> [!analogia] As chaves do hotel
>
> O hóspede abre o próprio quarto. A camareira abre todos, e **não** o cofre. O gerente abre o cofre. Um dia a camareira não consegue entrar em um quarto, e alguém diz: “dá a chave **mestra** para todo mundo que resolve”. Resolve mesmo. E, na semana seguinte, ninguém sabe quem levou o dinheiro.

```animacao
chaves-do-hotel-php
```

## Ler os números

| | Dono | Grupo | Outros |
| --- | --- | --- | --- |
| `640` | lê e escreve | lê | nada |
| `750` | tudo | lê e entra | nada |
| `777` | tudo | tudo | **tudo** |

Some: ler é 4, escrever é 2, executar é 1. Em uma **pasta**, executar quer dizer poder entrar.

## A regra

Quem publica o código **não** é quem o executa:

```arvore
loja/  # dono: publica; grupo: www-data
  public/ (750)
  src/ (750)
  vendor/ (750)
  .env (640)
  storage/ (770)  # aqui o PHP escreve
```

Por quê? Se uma falha deixar alguém gravar um arquivo pelo site, ele só consegue gravar em `storage`, onde **nada é executado**. O código está fora do alcance. Se o PHP pudesse escrever em `src`, a mesma falha trocaria a sua loja por outra.

## Ajustar

```bash
sudo chown -R publica:www-data /loja
sudo find /loja -type d -exec chmod 750 {} +
sudo find /loja -type f -exec chmod 640 {} +
sudo chmod -R u=rwX,g=rwX,o= /loja/storage /loja/bootstrap/cache
```

O `X` maiúsculo dá “entrar” só às pastas. Os arquivos não ganham execução.

E para os arquivos **novos**, criados depois, herdarem o grupo certo:

```bash
sudo find /loja/storage -type d -exec chmod g+s {} +
```

## O que o PHP vê

```php onde.php
<?php
declare(strict_types=1);

foreach (['src', 'storage', '.env'] as $alvo) {
    printf("%-8s %s  %s\n", $alvo, substr(sprintf('%o', fileperms($alvo)), -3), is_writable($alvo) ? 'escreve' : 'só lê');
}
```

```text saída
src      550  só lê
storage  770  escreve
.env     440  só lê
```

No teste acima, o usuário do PHP é também o dono, e por isso tirei dele a escrita. No servidor, donos diferentes fazem esse papel.

Tentando escrever onde não pode:

```php gravar.php
<?php
declare(strict_types=1);

var_dump(@file_put_contents('src/novo.php', 'x'));
echo error_get_last()['message'], "\n";
var_dump(file_put_contents('storage/recado.txt', 'x'));
```

Rodando com `php gravar.php`:

```text saída
bool(false)
file_put_contents(): Failed to open stream: Permission denied
int(1)
```

“Permission denied” não é defeito. É a camareira parada na porta do cofre. A pergunta certa não é “como libero?”. É “isto **deveria** escrever aqui?”.

## Procurar o que está aberto demais

```bash
find . -perm -o=w -not -type l
```

```text saída
./descuido
```

Tudo que aparecer aí pode ser alterado por qualquer usuário da máquina. O esperado é uma lista vazia.

## No Docker

O mesmo raciocínio. Copie o código como `root` e rode como `www-data`:

```dockerfile Dockerfile
COPY --chown=root:www-data --chmod=750 . /loja
RUN install -d -o www-data -g www-data -m 770 /loja/storage
USER www-data
```

E, se puder, rode o contêiner com `--read-only`, deixando gravável só o `storage`.

## O que fica

- [ ] Nenhum `777` no projeto, nem nos roteiros de publicação.
- [ ] O usuário do PHP não escreve no código.
- [ ] O `.env` não é lido por outros usuários.
- [ ] O `find` acima não devolve nada.

> [!nao] E em hospedagem compartilhada?
>
> Ali o PHP costuma rodar com o **seu** usuário, e dono e executor são o mesmo. Use `644` nos arquivos, `755` nas pastas e `600` no `.env`. É menos seguro, e é o que dá.

> [!atencao] Lembre assim
>
> A chave mestra para todos resolve hoje. E ninguém sabe quem levou o dinheiro.
