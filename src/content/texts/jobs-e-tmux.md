Um comando em **primeiro plano** prende o terminal até terminar. Em **segundo plano**, ele roda e devolve o prompt.

## Mandar para o segundo plano

```bash
npm start &     # já começa em segundo plano
jobs            # lista os trabalhos desta sessão
fg %1           # traz o trabalho 1 de volta
```

Se o programa já está rodando em primeiro plano:

```fluxo
Ctrl + Z: suspende o programa
bg: continua em segundo plano
fg: traz de volta quando quiser
```

A saída continua aparecendo na tela, misturada com o que você digita. Redirecione-a se atrapalhar: `npm start > app.log 2>&1 &`.

## E se eu fechar o terminal?

Ao fechar a sessão, os programas ligados a ela costumam receber o sinal SIGHUP e encerrar. Para um comando demorado em um servidor, há dois caminhos.

### nohup

Ignora o fechamento. É simples, mas você não volta para o programa depois.

### tmux

Mantém uma **sessão inteira** viva no servidor. A conexão caiu? Entre de novo e continue de onde parou.

---

```bash
nohup ./importar.sh > importar.log 2>&1 &
```

## tmux no dia a dia

```bash
tmux new -s deploy       # cria uma sessão chamada deploy
tmux ls                  # lista as sessões
tmux attach -t deploy    # volta para ela
```

Dentro do tmux, os atalhos começam com `Ctrl + B`. Solte as teclas e aperte a próxima.

- **`d`:** sai e deixa tudo rodando.
- **`c`:** cria uma janela.
- **`n` e `p`:** vai para a próxima janela e para a anterior.
- **`%`:** divide a tela na vertical.
- **`"`:** divide na horizontal.
- **`[`:** rola a tela para trás. `q` sai.

> [!nao] tmux no lugar de um serviço
>
> Ele é ótimo para o seu trabalho, mas não reinicia a aplicação que cai nem a inicia junto com a máquina. Em produção, use um serviço do **systemd**.
