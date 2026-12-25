Os três termos são usados como sinônimos no dia a dia, mas são coisas diferentes.

- **Terminal:** é a janela. Captura o que você digita e mostra o texto que volta. Não entende comandos. Exemplos: GNOME Terminal, iTerm2 e Windows Terminal.
- **Shell:** é o "cérebro" da linha de comando. Roda dentro do terminal, interpreta o texto e pede ao kernel para executar. Exemplos: Bash, Zsh e Fish.
- **Console:** era o monitor e o teclado ligados direto na máquina. Hoje são as telas de texto que você abre com `Ctrl + Alt + F1` até `F6`, fora da interface gráfica.

```fluxo
Teclado: você digita ls
Terminal: envia o texto ao shell
Shell: interpreta e inicia o programa ls
Kernel: executa e lê a pasta
Terminal: mostra o resultado na tela
```

O terminal e o shell conversam por um **pseudoterminal** (PTY). O comando `tty` mostra qual é o seu, por exemplo `/dev/pts/0`.

## Bash e Zsh

### Bash

Vem na maioria das distribuições e dos servidores. É a escolha segura para **scripts**.

### Zsh

Tem recursos melhores para o uso no dia a dia: autocompletar, histórico compartilhado, plugins e prompt configurável.

---

Dá para usar os dois: Zsh no seu terminal e Bash nos scripts. Eles são parecidos, mas não são totalmente compatíveis. Por isso o script deve dizer na primeira linha quem o executa.

```bash
echo $SHELL            # o shell padrão do seu usuário
ps -p $$ -o comm=      # o shell que está rodando agora
```

## Zsh não é Oh My Zsh

- **Zsh:** é o shell.
- **Oh My Zsh:** é um conjunto de configurações e plugins para o Zsh.
- **Tema:** é só a aparência do prompt, como Powerlevel10k ou Spaceship.

Um prompt bonito não muda o que o shell consegue fazer. E muitos plugins juntos deixam a abertura do terminal lenta.

## Onde fica a configuração

```bash
~/.bashrc    # Bash interativo
~/.zshrc     # Zsh interativo

source ~/.zshrc   # recarrega sem fechar o terminal
```

> [!nao] Senha e token no arquivo de configuração
>
> O `.zshrc` costuma ir parar em um repositório de *dotfiles*. Não guarde segredos ali.

> [!atencao] Cuidado com curl em um shell
>
> `curl URL | sh` baixa um código e o executa na hora, sem você ver. Use apenas a fonte oficial e, na dúvida, baixe e leia antes.
