> [!definicao]
>
> O **Git** é um sistema de controle de versão distribuído, criado por Linus Torvalds em 2005. Ele registra cada mudança do projeto e permite voltar no tempo.

Se você escreve código sem Git, está jogando no modo hardcore, sem save automático.

## Para que ele serve

- **Histórico:** saber o que mudou, quando, por quem e por quê.
- **Segurança:** desfazer uma mudança sem depender de cópias da pasta.
- **Equipe:** várias pessoas mexem no projeto ao mesmo tempo, sem caos.
- **Experimentos:** cada ideia fica em uma linha separada, chamada de branch.

## Centralizado ou distribuído?

Antes do Git, o comum era um servidor guardar tudo. Sem ele, ninguém consultava o histórico nem gravava versões.

| Modelo | Exemplo | Como funciona |
| --- | --- | --- |
| Centralizado | SVN | Um servidor central guarda o histórico |
| Distribuído | Git | Cada pessoa tem o repositório completo |

No Git, você cria versões, compara e troca de branch **sem internet**. O servidor é só um ponto de sincronização.

## Repositório local e remoto

### Local

Fica no seu computador, dentro da pasta `.git`. Contém os commits, os branches e as tags. Funciona sozinho.

### Remoto

É outra cópia do mesmo repositório, em um servidor. Serve para colaborar, revisar código e rodar automações.

---

Um remoto também ajuda como cópia de segurança, mas só do que foi **enviado**. O que está apenas no seu computador não está salvo em mais lugar nenhum.

## Git não é GitHub

| Git | GitHub |
| --- | --- |
| Ferramenta de versionamento | Serviço que hospeda repositórios |
| Roda no seu computador | Roda na internet |
| Funciona offline | Depende do servidor |
| Código aberto | Produto da Microsoft |

> [!analogia]
>
> O Git é o motor. O GitHub é a garagem. Você pode usar o Git sem o GitHub, mas o GitHub não faz sentido sem o Git.
