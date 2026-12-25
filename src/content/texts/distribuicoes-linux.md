> [!definicao]
>
> Uma **distribuição (distro)** é uma versão empacotada e configurada do sistema GNU/Linux, pronta para uso.

O kernel e as ferramentas GNU têm código aberto, então qualquer pessoa pode empacotá-los do jeito que preferir. Uma distro costuma trazer:

1. o kernel Linux;
2. as ferramentas de base;
3. um **gerenciador de pacotes**, como `apt`, `dnf` ou `pacman`;
4. programas já instalados e, às vezes, uma interface gráfica.

## As principais famílias

O que mais muda de uma família para outra é o gerenciador de pacotes e o ritmo de atualização.

| Família | Exemplos | Pacotes | Onde aparece |
| --- | --- | --- | --- |
| **Debian** | Debian, Ubuntu, Linux Mint | `apt` | Servidores, nuvem e desktop |
| **Red Hat** | RHEL, Rocky, AlmaLinux, Fedora | `dnf` | Empresas e servidores |
| **Arch** | Arch, Manjaro | `pacman` | Desktop de quem gosta de montar tudo |
| **Alpine** | Alpine | `apk` | Imagens de contêiner enxutas |

O Amazon Linux também usa `dnf` e é próximo do Fedora.

## Servidor ou desktop?

A base é a mesma. O que muda é o foco e os pacotes incluídos.

### Distro de servidor

- Sem interface gráfica (*headless*): você trabalha por SSH, e sobra mais memória e CPU para a aplicação.
- Foco em versões **LTS** (*Long Term Support*), com anos de correções.
- Exemplos: Ubuntu Server, Debian, Rocky Linux, Amazon Linux.

### Distro de desktop

- Interface gráfica, como GNOME ou KDE, com uso parecido com o do Windows e do macOS.
- Navegador, reprodutor de mídia, pacote office e Wi-Fi prontos.
- Exemplos: Ubuntu Desktop, Linux Mint, Pop!_OS.

---

> [!atencao] O CentOS que muita gente conhece acabou
>
> O CentOS Linux chegou ao fim em 2024. Quem precisa de um sistema compatível com o RHEL, sem a assinatura, costuma usar **AlmaLinux** ou **Rocky Linux**.

## Como escolher

- **Servidor:** Ubuntu LTS ou Debian. Têm muita documentação e estão em toda nuvem.
- **Empresa:** RHEL ou um compatível, quando há contrato ou certificação envolvida.
- **Contêiner:** Debian *slim* ou Alpine, pelo tamanho.
- **Estudo:** a mesma distro que você usa ou vai usar no trabalho.

> [!nao] Distro sem suporte em produção
>
> Quando o suporte acaba, as correções de segurança param. Confira a data de fim da sua versão antes de instalar, e planeje a troca antes dela chegar.
