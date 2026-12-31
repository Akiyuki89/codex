> [!definicao]
>
> Depois de pagar, o VPS ainda está vazio. A **configuração inicial** escolhe onde ele fica, qual Linux roda e como você entra.

> [!analogia] Escolher o lote e a planta
>
> Depois de construída a casa, não dá para mudar o terreno de cidade nem trocar a fundação. Essas duas decisões vêm **primeiro**. A cor da parede fica para depois.

```animacao
lote-e-planta-vps
```

## Antes: a sua chave

A chave SSH substitui a senha. No seu computador:

```bash
ssh-keygen -t ed25519 -C "meu-notebook"
cat ~/.ssh/id_ed25519.pub
```

Aceite o caminho sugerido e ponha uma senha na chave. São dois arquivos:

| Arquivo | O que é |
| --- | --- |
| `id_ed25519` | A chave **privada**. Nunca sai do seu computador |
| `id_ed25519.pub` | A chave **pública**. Pode ir para qualquer servidor |

A Hostinger aceita Ed25519 e ECDSA. Chave RSA, comum em tutoriais antigos, é recusada.

## No painel

1. Compre o plano e abra **VPS** no painel da Hostinger.
2. Clique em **Setup**.
3. **Localização**: Brasil, para público brasileiro.
4. **Sistema**: Ubuntu LTS puro, sem painel. Este módulo foi testado no Ubuntu 24.04.
5. **Senha do root**: longa e aleatória, guardada em um gerenciador de senhas.
6. **Chave SSH**: cole o conteúdo do arquivo `.pub`.
7. Confirme e espere alguns minutos.

O painel mostra o **IPv4**, um número como `203.0.113.10`. Anote.

## Qual sistema

| Opção | Quando |
| --- | --- |
| **Ubuntu LTS** | Padrão. Cinco anos de correções |
| **Debian** | Parecido, mais enxuto |
| **Ubuntu com Docker** | Já vem com Docker e libera o [Docker Manager](/conceitos/docker-manager-da-hostinger) |
| Com painel (CloudPanel e outros) | Prefere botões a terminal |

## Mudou de ideia?

Em **OS & Panel** dá para reinstalar. **Apaga tudo**: arquivos, banco e snapshot. No primeiro dia, não há problema. Depois, só com backup fora da máquina.

> [!sim] Guarde a chave com cópia
>
> Notebook quebrado sem cópia da chave vira uma tarde no terminal do navegador.

> [!nao] Mandar a chave privada para alguém "configurar"
>
> Quem tem o arquivo entra. Peça a chave **pública** da pessoa e adicione a dela.

> [!atencao] Nome da máquina
>
> O hostname, algo como `srv123.hstgr.cloud`, funciona no lugar do IP e ajuda enquanto você não tem domínio.
