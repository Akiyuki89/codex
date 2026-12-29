> [!definicao]
>
> **Perícia digital** é a coleta e a análise de evidências com um **método** que outra pessoa possa repetir. Preservar é a parte que todo mundo da equipe precisa saber, mesmo quem nunca vai analisar.

> [!analogia] O vaso quebrado
>
> O vaso da sala está em **cacos**. A primeira vontade é varrer. Mas, se quer saber o que houve, **pare na porta**. Tire uma foto. Olhe a poça: ela vai **secar** logo, então comece por ela. Ponha os cacos em um saquinho com **etiqueta**. Monte o quebra-cabeça com as **fotos**, e não com os cacos. E anote quem entrou na sala, porque as suas próprias pegadas vão **confundir** tudo.

```animacao
vaso-quebrado-cy
```

## O que some primeiro

**Ordem de coleta**

```fluxo
Memória e programas abertos
Conexões de rede
Arquivos temporários
Disco
Logs centrais e backups
```

Desligar da tomada apaga os dois primeiros. Por isso, a regra geral é **isolar da rede e manter ligado**, até alguém decidir.

## Uma cópia comum já muda a história

Pegamos um arquivo de log de 28/12, às 23h20, e copiamos de dois jeitos:

| Arquivo | Data de modificação |
| --- | --- |
| Original | 28/12, 23:20 |
| `cp -p`, que preserva | 28/12, 23:20 |
| `cp` comum | **29/12, 03:49** |

A cópia comum trocou a hora do evento pela hora da cópia. Em uma linha do tempo, isso inventa um fato.

## O selo

Antes de qualquer análise, calcule o hash e guarde:

```text saída
$ sha256sum caso/acesso.log | tee caso.sha256
dc0cab22b90bbca6e0c3e4429fce8c0f8706a12bf504a6c91ba5b294779ab7b7  caso/acesso.log

$ sha256sum -c caso.sha256
caso/acesso.log: OK
```

Mudamos **um número** no arquivo e conferimos de novo:

```text saída
caso/acesso.log: FAILED
sha256sum: WARNING: 1 computed checksum did NOT match
```

O hash prova que nada mudou **desde que foi calculado**. Guarde-o longe do arquivo, porque quem troca um pode trocar o outro.

## Cadeia de custódia

É o diário de cada item: por quais mãos passou.

| Quando | Quem | O que fez | SHA-256 |
| --- | --- | --- | --- |
| 29/12, 08h10 | Eva | Copiou `acesso.log` de `portal`, com Leo ao lado | `dc0c…b7b7` |
| 29/12, 08h25 | Eva | Guardou no cofre, pendrive nº 3, lacre 118 | igual |
| 29/12, 14h00 | Rui | Retirou uma **cópia** para análise | igual |

No Brasil, o Código de Processo Penal descreve a cadeia de custódia nos artigos 158-A a 158-F. Um buraco nesse diário dá motivo para questionarem a prova.

## Se a máquina é virtual ou na nuvem

É mais fácil: um **snapshot** do disco, e da memória quando o sistema oferece, congela tudo sem tocar por dentro. Marque-o como “não apagar”, restrinja quem o vê e trabalhe em outro.

## Os primeiros minutos

- [ ] Fotografei a tela, se havia algo nela
- [ ] Anotei a hora do computador **e** a hora certa
- [ ] Isolei da rede sem desligar
- [ ] Ninguém mais usa a máquina
- [ ] Pedi que os logs centrais daquele período não sejam apagados
- [ ] Tudo que **eu** fiz está escrito

O NIST tem um guia clássico, a [SP 800-86](https://csrc.nist.gov/pubs/sp/800/86/final). O módulo de Perícia digital, adiante, entra nos detalhes.

> [!nao] Rodar o antivírus “para ver o que tem”
>
> Ele apaga arquivos, muda datas e escreve no disco. Pode sumir com a única amostra. Primeiro a cópia, depois a varredura, e na cópia.

> [!atencao] Saiba quando parar
>
> Se houver chance de processo, demissão ou crime contra pessoas, não improvise. Isole, preserve e chame um perito e o jurídico. E, ao topar com conteúdo de abuso infantil, não copie: pare e chame a polícia.
