> [!definicao]
>
> O **Autopsy** é um programa gratuito, com janelas, para examinar **imagens de disco**: arquivos, apagados, histórico, linha do tempo. O **Volatility 3** é um conjunto de comandos que examina uma **cópia da memória**: processos, conexões, o que estava aberto.

> [!analogia] A casa fotografada e o bolo ainda quente
>
> Nas fotos da casa há móveis, gavetas, papéis no lixo. Dá para estudar por semanas. O bolo morno na mesa conta outra coisa: alguém estava ali agora há pouco. Só que ele esfria. Quem chega e fotografa tudo antes de pôr a mão no bolo perdeu uma informação.

```animacao
casa-e-bolo-quente
```

## O que só cada uma conta

| Pergunta | Disco | Memória |
| --- | --- | --- |
| Que arquivos foram apagados? | **sim** | pouco |
| O que rodava naquele instante? | não | **sim** |
| Com quem estava conectado? | não | **sim** |
| O que aconteceu em março? | **sim** | não |
| Malware [sem arquivo](/conceitos/malware-sem-arquivo-fileless)? | rastros | **sim** |
| Chave de um disco cifrado aberto? | não | às vezes |

Por isso a memória vem **primeiro**: ela some ao desligar. A [ordem de volatilidade](/conceitos/ordem-de-volatilidade) existe por causa do bolo.

## Por baixo do Autopsy

O Autopsy é uma janela sobre o **The Sleuth Kit**, um conjunto de comandos. Com eles, dá para ver o princípio. Aqui está uma imagem minúscula, com três arquivos, um deles apagado:

```bash
fls cartao.img
```

```text saída
r/r 3:	LISTA.TXT
r/r * 4:	_ILHETE.TXT
r/r 5:	FOTO.TXT
```

O asterisco marca o apagado. A primeira letra do nome se perdeu, porque é assim que esse formato de cartão marca um arquivo como apagado. O conteúdo ficou, e o número 4 leva até ele:

```bash
icat -r cartao.img 4
```

```text saída
Caixa 2: 14:10 retirada sem recibo
```

E o exame não mudou nada:

```bash
sha256sum -c antes.txt
```

```text saída
cartao.img: OK
```

Isso funciona em cartões e discos comuns. Em **SSD**, o próprio disco limpa o espaço apagado pouco depois, e a chance cai muito.

O Autopsy faz isso para milhões de arquivos e ainda reconhece históricos, e-mails, fotos com localização e resumos de arquivos conhecidos.

## O Volatility em cinco perguntas

| Pergunta | Comando (Windows) |
| --- | --- |
| Que programas rodavam? | `windows.pslist`, `windows.pstree` |
| Há algum escondido? | `windows.psscan`, e comparar |
| Com que linha de comando? | `windows.cmdline` |
| Com quem falavam? | `windows.netscan` |
| Há código onde não deveria? | `windows.malware.malfind` |

No Linux os nomes começam com `linux.` e é preciso ter os **símbolos** do núcleo exato daquela máquina. Prepare-os antes, ou a memória copiada fica ilegível no dia.

O artigo [memória com Volatility](/conceitos/memoria-com-volatility) traz a leitura passo a passo.

## Juntar as duas

A memória mostra `upd.exe` conectado a um endereço. O disco mostra quando o arquivo nasceu, quem o baixou e o que veio antes. **Um achado sozinho é pista. Dois, de fontes diferentes, sustentam um laudo.**

- [ ] Memória copiada antes de desligar.
- [ ] Disco copiado com bloqueio de escrita.
- [ ] Resumo anotado antes de abrir e conferido no fim.
- [ ] Cópia de trabalho separada da original.
- [ ] Cada passo no diário, com hora e versão da ferramenta.

Há perícia que vai a juízo. Se for o caso, pare e chame [profissional habilitado](/conceitos/o-laudo-que-se-sustenta) antes de abrir o programa.

> [!nao] O que rodou
>
> O Sleuth Kit examinou uma imagem de disquete feita na hora. O Autopsy não foi aberto, e o Volatility não analisou memória nesta página.

> [!atencao] Treine com imagens públicas
>
> O projeto CFReDS, do NIST, oferece discos e memórias de casos fictícios, com perguntas. É como ter a cena montada, sem estragar a de ninguém.

## Fontes

- [Autopsy](https://www.autopsy.com/)
- [Volatility 3: documentação](https://volatility3.readthedocs.io/)
- [NIST: CFReDS](https://cfreds.nist.gov/)
