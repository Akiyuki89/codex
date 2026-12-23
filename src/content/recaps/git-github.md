## commits-no-git
- Um commit é uma versão gravada do projeto. Cada um aponta para o anterior, e essa sequência forma o histórico.
- Ele fica só na sua máquina até o `git push`.
- Senha enviada em um commit continua no histórico, mesmo apagada no seguinte. Troque a senha.

## branches-e-merge
- Um branch é um nome que aponta para um commit e avança a cada novo commit. O merge junta duas linhas de trabalho.
- Quanto mais tempo o branch vive, maior a chance de conflito.
- Não faça rebase de um branch que outras pessoas usam, e rode os testes depois do merge.

## pull-requests
- É uma proposta de mudança do GitHub, não do Git: reúne a diferença, a conversa e as verificações automáticas.
- PR pequeno recebe revisão melhor. Não misture refatoração com mudança de comportamento.
- Aprovação complementa os testes, não os substitui.
