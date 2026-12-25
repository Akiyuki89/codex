> [!definicao]
>
> Estritamente falando, o **Linux não é um sistema operacional completo**. Ele é um **kernel**: o núcleo que faz a ponte entre o software e o hardware do computador.

Foi criado por Linus Torvalds em 1991. A função dele é gerenciar os recursos da máquina. Todo o resto do sistema roda em cima dessa fundação.

- **CPU:** decide qual programa usa o processador e por quanto tempo.
- **Memória:** entrega e protege a memória de cada programa.
- **Dispositivos:** conversa com discos, placas de rede e teclado por meio de drivers.
- **Arquivos:** organiza os dados do disco em pastas e arquivos.
- **Segurança:** confere quem pode acessar o quê.

## Linux ou GNU/Linux? — o motor e o carro inteiro

| Componente | O que é | Exemplo prático |
| --- | --- | --- |
| **Linux** | O kernel, ou seja, o motor. Gerencia o hardware, mas não traz utilitários para o usuário final. | Gerência de memória, drivers |
| **GNU** | O *userland*: chassi, volante e bancos. São as ferramentas essenciais criadas pelo Projeto GNU. | `bash`, `ls`, `grep`, `gcc`, `tar` |

Juntando o kernel (Linux) com as ferramentas de base (GNU), temos um sistema operacional completo. Por isso muita gente prefere o nome **GNU/Linux**. No dia a dia, quase todo mundo diz só "Linux".

> [!atencao] Nem todo Linux é GNU
>
> O Android usa o kernel Linux sem as ferramentas GNU. O Alpine, muito usado em contêineres, traz o BusyBox no lugar delas. Por isso um comando pode aceitar opções diferentes de um sistema para outro.

## Kernel e sistema operacional

### Kernel

É a peça central e invisível, que faz o trabalho pesado. Só ele fala diretamente com o hardware.

### Sistema operacional

É o pacote completo: o kernel, o terminal, os programas básicos, as bibliotecas e, se houver, a interface gráfica.

---

Se a sua API em Node.js precisa ler um arquivo, ela não fala com o disco. Ela pede ao kernel, e o kernel fala com o SSD.

```fluxo
Sua API: chama readFile
Node.js: faz uma chamada de sistema
Kernel: confere a permissão e localiza o arquivo
SSD: devolve os bytes
```

## Veja na sua máquina

```bash
uname -r              # versão do kernel
cat /etc/os-release   # nome e versão da distribuição
```

O primeiro comando fala do **kernel**. O segundo fala da **distribuição**, que é o próximo assunto.
