> [!definicao]
>
> **Menor privilégio** é dar a cada pessoa e a cada programa só o poder de que precisam, pelo tempo que precisam. No Linux, o **sudo** faz isso para pessoas: executa **um comando** com o poder de outra conta, quase sempre o root, e anota quem pediu.

> [!analogia] A gerente do supermercado
>
> A caixa do supermercado registra compras o dia todo. Para cancelar um item, ela chama a **gerente**, que passa o cartão. O cartão não fica com a caixa. Ele serve para aquele cancelamento, e o sistema imprime a hora e o nome. Se a loja desse um cartão de gerente a cada caixa, “para agilizar”, ninguém mais saberia quem cancelou o quê.

```animacao
cartao-da-gerente-cy
```

## Ler uma regra

A Ana cuida da loja e precisa reiniciar o serviço. Só isso. A regra fica em um arquivo próprio:

```text /etc/sudoers.d/loja
ana ALL=(root) /usr/bin/systemctl restart loja.service
```

| Pedaço | Significa |
| --- | --- |
| `ana` | Quem pode. `%caixa`, com `%`, seria um grupo |
| `ALL` | Em quais máquinas a regra vale |
| `(root)` | Com o poder de quem |
| `/usr/bin/systemctl restart loja.service` | O comando exato, com o caminho inteiro |

Qualquer pessoa pode perguntar o que lhe é permitido:

```bash
sudo -l
```

```text
User ana may run the following commands on oficina:
    (root) /usr/bin/systemctl restart loja.service
```

E, se ela tentar outra coisa, o sudo recusa. Esta é a resposta do Ubuntu 26.04 para `sudo cat /etc/shadow`:

```text
sudo: I'm sorry ana. I'm afraid I can't do that
```

## Sempre com o visudo

Um erro de digitação nesse arquivo pode deixar todos sem sudo. O `visudo` confere antes de gravar. Esquecemos um parêntese de propósito:

```bash
sudo visudo -f /etc/sudoers.d/loja    # edita com conferência
sudo visudo -c                        # só confere tudo
```

```text
/tmp/torto:1:15: syntax error: expecting ')' but found '/'
ana ALL=(root /usr/bin/id
              ^
visudo: invalid sudoers file
```

## Regras que parecem pequenas e não são

Alguns comandos sabem **abrir outros programas**. Editores de texto, paginadores, linguagens como Python e ferramentas de arquivo entram nessa conta. Liberar um deles com sudo é liberar tudo, porque o programa aberto por dentro herda o poder.

Ao revisar, desconfie de:

- **`NOPASSWD: ALL`**: poder total, sem senha. Se a conta for tomada, a máquina vai junto.
- **Curingas**, como `/opt/loja/*`: a pessoa escolhe o que há no lugar do asterisco.
- **Script que a própria pessoa pode alterar**: ela troca o conteúdo e roda como root.
- **Editor de texto**: para editar um arquivo do sistema, use `sudoedit`. Ele abre uma **cópia** com a conta comum e devolve no fim.

## Quem usou

O sudo registra o uso. É aqui que se vê a diferença entre “o root fez” e “a **Ana** fez, com o poder do root”:

```bash
journalctl _COMM=sudo --since today
```

Procure por recusas seguidas da mesma conta, uso de madrugada e comando que não combina com o trabalho da pessoa.

- [ ] Login direto como root desligado no SSH
- [ ] Uma conta por pessoa, sem conta “compartilhada”
- [ ] Regras em `/etc/sudoers.d/`, uma por assunto, e revisadas a cada trimestre
- [ ] Nenhum `NOPASSWD` fora de automação bem estreita

> [!nao] Entrar com sudo su e ficar
>
> A partir daí, tudo aparece como root, e o registro por pessoa se perde. Use o sudo comando a comando.

> [!atencao] O sudo do Ubuntu mudou de casa
>
> Desde a versão 25.10, o Ubuntu usa o **sudo-rs**, reescrito em Rust, uma linguagem que evita uma família inteira de defeitos de memória. As regras comuns funcionam igual. O programa antigo continua lá, com o nome `sudo.ws`.
