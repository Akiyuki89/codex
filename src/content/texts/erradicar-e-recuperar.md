> [!definicao]
>
> **Erradicar** é remover o invasor e **o que o deixou entrar**: contas criadas, programas, tarefas, a falha explorada. **Recuperar** é devolver o serviço, a partir de algo em que se confia, e conferir que ficou bem.

> [!analogia] Piolho na escola
>
> Lavar uma cabeça não resolve. Tem o travesseiro, o boné, o **irmão**. Se um escapa, em dez dias começa tudo de novo. A família trata todos no **mesmo dia**, lava a roupa de cama e olha de novo na semana seguinte. É na segunda olhada que se descobre se acabou.

```animacao
piolho-na-escola
```

## Limpar ou reinstalar?

Se alguém teve poder de **administrador** na máquina, pode ter mudado qualquer coisa, inclusive as ferramentas com que você procura. A regra é curta: **reinstale**.

| Situação | Caminho |
| --- | --- |
| Conta comum invadida, sem programa instalado | limpar a conta |
| Programa indesejado, sem administrador | reinstalar costuma ser mais rápido do que ter certeza |
| Administrador invadido | reinstalar, sempre |
| Controlador de domínio invadido | plano próprio, com ajuda de fora |

Se os servidores nascem de um arquivo, como em infraestrutura como código, reinstalar leva minutos. É um ótimo motivo para ter isso **antes**.

## O que foi trocado?

Mesmo para reinstalar, é preciso saber o que mudou, para fechar a porta certa. O Ubuntu guarda o hash dos arquivos que instala, e compara:

```bash
dpkg --verify
```

Em um contêiner de teste, alterei de propósito um arquivo de sistema e criei uma tarefa agendada:

```text saída
??5?????? c /etc/bash.bashrc
??5??????   /usr/bin/ldd
```

O `5` na terceira posição quer dizer “conteúdo diferente do original”. O `c` marca arquivo de configuração, que muda por motivos honestos também.

A tarefa agendada **não** aparece: ela não veio de pacote nenhum. Para isso, procure o que é **novo** desde o começo do incidente:

```bash
find /etc /usr -xdev -type f -newermt '2026-12-28 03:00'
```

```text saída
/etc/bash.bashrc
/etc/cron.d/atualiza
/etc/group
/etc/gshadow
/etc/passwd
/etc/shadow
/etc/subgid
/etc/subuid
/usr/bin/ldd
```

E quem tem poder total? Só o `root` deveria ter o número zero:

```text saída
root
suporte2
```

Uma segunda conta de administrador, com nome simpático. É o tipo de coisa que sobrevive a uma limpeza apressada. O artigo [Caçar persistência](/conceitos/cacar-persistencia) lista os outros esconderijos.

:::nota
Essas conferências rodam **dentro** da máquina suspeita e confiam nas ferramentas dela. Servem para achar pistas, e não para declarar que está limpa. Para isso, olhe o disco a partir de outro sistema.
:::

## A ordem de erradicar

1. Conhecer **todas** as máquinas e contas atingidas.
2. Fechar a **entrada**: a correção, a porta, a conta sem segundo fator.
3. Reinstalar ou remover, tudo na mesma janela.
4. **Depois** de limpo, trocar senhas, chaves e certificados.

Trocar senhas antes, com o invasor dentro, é entregar as novas também.

## De qual backup?

O mais recente pode já estar contaminado. A [linha do tempo](/conceitos/linha-do-tempo-do-ataque) diz quando começou. Então:

- **Sistema**: reinstale do zero, com as correções em dia.
- **Dados**: do backup, conferidos. Dados raramente carregam a invasão.
- **Configuração**: do repositório, revisada linha a linha.

## Voltar por etapas

**Da máquina limpa ao normal**

```fluxo
Restaurar em rede separada
Conferir: versão, contas, tarefas, dados
Ligar para poucos usuários
Vigiar de perto por alguns dias
Abrir para todos
```

Comece pelo que **sustenta** os outros: identidade, rede, banco. O portal vem depois.

- [ ] A falha de entrada está corrigida, e alguém **testou**
- [ ] Registros ligados e chegando ao servidor central
- [ ] Alertas novos para o jeito como entraram
- [ ] Quem usa sabe o que esperar
- [ ] Há um critério escrito de “acabou”: por exemplo, **sete dias** sem sinal

> [!nao] “Já voltou, pode fechar”
>
> A pressão para declarar o fim é grande. Quem volta sem fechar a entrada costuma ver o mesmo invasor em dias, agora mais cuidadoso.

> [!atencao] Guarde uma cópia da doente
>
> Antes de reinstalar, tire uma imagem do disco. Se em um mês surgir uma pergunta nova, a resposta estará ali.
