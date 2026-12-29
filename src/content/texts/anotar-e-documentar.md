> [!definicao]
>
> **Documentar** é deixar um registro que permita a **outra pessoa**, ou a você daqui a seis meses, entender o que foi feito, repetir e conferir. Em segurança, isso também é **prova**.

> [!analogia] A receita da avó
>
> O bolo da avó era perfeito, e a receita dizia: “farinha **até dar o ponto**, um punhado de açúcar, forno **bom**”. Ninguém conseguiu repetir. A tia, mais esperta, ficou ao lado e mediu tudo: 3 xícaras, 180 graus, 40 minutos, e “**na primeira vez queimou, a 220**”. O bolo é o mesmo. Só um deles sobreviveu.

```animacao
receita-da-avo-cy
```

## Uma nota que serve

```text 2026-12-28-rede-interna.md
# Rede interna entre duas VMs

Objetivo:  provar que o alvo não alcança a internet
Ambiente:  Ubuntu 26.04, QEMU 10.2.1, Alpine 3.25.1
Snapshot:  01-instalacao-limpa

## 21:40  o que fiz
ping -c 1 1.1.1.1   (dentro do alvo)

## o que vi
ping: sendto: Network unreachable

## o que acho
Falta a rota padrão. Confirmar com ip route.

## 21:43  confirmado
ip route mostra só 10.66.0.0/24

Não testei: IPv6
```

Três coisas fazem a diferença:

| Parte | Por quê |
| --- | --- |
| **Ambiente** com versões | O mesmo comando muda entre versões |
| **Vi** separado de **acho** | Fato não se discute. Opinião pode estar errada |
| **Não testei** | Evita que alguém confie no que ninguém verificou |

## Deixe o terminal anotar por você

O `script` grava tudo o que passa na tela:

```bash
script -T tempos.txt sessao.txt     # começa a gravar
exit                                # termina
```

```text sessao.txt
Script started on 2026-12-29 01:09:58+00:00
2026-12-29T01:09:58Z
SHA256SUMS  portaria.log

Script done on 2026-12-29 01:09:58+00:00 [COMMAND_EXIT_CODE="0"]
```

Com o arquivo de tempos, o `scriptreplay` mostra a sessão de novo, no ritmo original. Lembre que ele grava **tudo** o que aparece, inclusive um segredo mostrado na tela.

## Uma pasta por estudo

```arvore
2026-12-28-rede-interna/
├── LEIAME.md  # objetivo, ambiente e conclusão
├── autorizacao.md  # escopo e quem permitiu
├── notas/  # o diário, com horários
├── evidencias/  # saídas, capturas e telas
│   └── SHA256SUMS  # a impressão digital de cada uma
└── receita/  # scripts e arquivos para montar de novo
```

Gere os resumos no momento em que guarda, e confira quando for usar:

```bash
sha256sum * > SHA256SUMS
sha256sum -c SHA256SUMS
```

A pasta mora **fora** da VM. Um [snapshot](/conceitos/snapshots-voltar-no-tempo) restaurado leva embora tudo o que estava dentro.

## Antes de mostrar a alguém

Notas de laboratório juntam senhas e tokens sem ninguém perceber. Procure:

```bash
grep -rnEi 'authorization:|bearer |senha|BEGIN .*PRIVATE KEY' notas/
```

```text
notas/dia1.md:2:Authorization: Bearer abc.def
notas/dia1.md:3:senha do laboratorio: trocar
```

Achou? Apague da nota **e troque o segredo**. Se a pasta já foi para o Git, o histórico guarda a versão antiga. A busca não pega tudo, então leia também com os olhos, sobretudo as **imagens**.

## Do diário ao relatório

Quem decide não vai ler o seu diário. Vai ler uma página:

| Seção | Responde |
| --- | --- |
| Resumo | O que é e por que importa, sem sigla |
| Risco | O que pode acontecer, com quem, e quão provável é |
| Evidência | Como sei, em passos que se repetem |
| Correção | O que fazer, e como conferir que resolveu |
| Limites | O que ficou de fora |

- [ ] Uma pessoa de fora entendeu o resumo
- [ ] Cada afirmação aponta para uma evidência
- [ ] Nenhum dado pessoal sobrou

> [!nao] Tela sem contexto
>
> Uma imagem chamada `print3.png` não diz a máquina, a hora nem o comando. Prefira o **texto**, que dá para pesquisar e comparar. Quando a tela for necessária, escreva uma legenda.

> [!atencao] Anote também o que deu errado
>
> “Tentei X e falhou com a mensagem Y” economiza a tarde de quem vier depois, que provavelmente será você. Neste módulo, o erro de sub-redes esgotadas do Docker virou [um aviso útil](/conceitos/conteineres-no-laboratorio) porque alguém guardou a mensagem exata.
