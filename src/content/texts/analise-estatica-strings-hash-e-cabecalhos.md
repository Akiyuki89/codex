> [!definicao]
>
> **Análise estática** é examinar um programa **parado**, como quem olha um motor desligado. O contrário é a [análise dinâmica](/conceitos/analise-dinamica-arquivos-processos-e-rede), com ele funcionando. A estática vem antes porque é segura e rápida.

> [!analogia] O pacote sem remetente
>
> Chegou uma caixa. Antes de abrir, você olha a etiqueta, sente o peso, balança perto do ouvido, cheira. Faz **tique-taque**? Não abre. Só de fora, já sabe se é livro, louça ou motivo para chamar alguém.

```animacao
pacote-sem-remetente
```

## 1. O que é isto?

O nome mente. O começo do arquivo, não:

```bash
file fatura.pdf
```

```text saída
fatura.pdf: ELF 64-bit LSB pie executable, x86-64, version 1 (SYSV), dynamically linked, 
interpreter /lib64/ld-linux-x86-64.so.2, 
BuildID[sha1]=dc66370a50bd0ef90a421afd17f7bb7d1bf5e71e, for GNU/Linux 3.2.0, not stripped
```

Uma “fatura” que é um **programa** de Linux. O caso já mudou de tamanho. Traduzindo as outras palavras:

- `64-bit`, `x86-64`: feito para processadores comuns de computador;
- `dynamically linked`: usa bibliotecas do sistema;
- `not stripped`: os **nomes** das funções ainda estão lá, o que ajuda muito.

## 2. Alguém já viu?

```bash
sha256sum fatura.pdf
```

```text saída
f8a7ceeb2d7c5b0313307611643d49ef2b59c5409bbc76c84f090628b1d2304c
```

Pesquise esse número no [VirusTotal](https://www.virustotal.com/) e no MalwareBazaar. Pesquisar o **hash** não envia o arquivo.

| Resultado | Leia assim |
| --- | --- |
| dezenas de antivírus acusam | é conhecido; leia os relatórios |
| um ou dois acusam | pode ser engano; investigue |
| nunca visto | não quer dizer limpo: pode ser novo, ou feito para você |

## 3. O que ele carrega escrito?

Programas guardam mensagens, endereços e nomes de arquivo. O comando `strings` mostra trechos legíveis:

```bash
strings -n 6 fatura.pdf
```

```text saída
/lib64/ld-linux-x86-64.so.2
socket
strlen
fclose
connect
fwrite
inet_pton
libc.so.6
[]A\A]
D$HdH+
127.0.0.1
pronto
sem rede, tento depois
Leitor de PDF Rapido 3.0
saida/.leitor.conf
instalado=1
GET /oi?v=3 HTTP/1.1
Host: %s
User-Agent: LeitorRapido/3.0
Connection: close
*/6)5t?"?7*65t34,;63>
frame_dummy
leitor.c
config
decodifica
.plt.sec
```

Em uma lista curta, uma história:

| Texto | Sugere |
| --- | --- |
| `socket`, `connect` | usa rede |
| `127.0.0.1` | com quem fala |
| `GET /oi?v=3`, `User-Agent` | conversa como um navegador |
| `Host: %s` | o nome é preenchido na hora: **de onde ele vem**? |
| `saida/.leitor.conf` | grava um arquivo escondido |
| `*/6)5t?"?7*65t34,;63>` | lixo, ou algo **disfarçado** |

O `%s` e o texto estranho combinam. Alguém escondeu o nome do servidor. Vamos atrás dele em [ofuscados](/conceitos/empacotados-e-ofuscados).

Em programas de Windows, use também `strings -e l`, que procura textos de 16 bits, comuns por lá.

## Que ações ele sabe fazer?

Os nomes das funções emprestadas do sistema funcionam como uma lista de ferramentas na mochila:

```bash
objdump -T leitor | grep -oE '[a-z_]+$' | sort -u
```

```text saída
close connect fclose fopen fwrite inet_pton mkdir puts socket strlen write
```

Tem `mkdir`, `fopen` e `connect`: cria pasta, abre arquivo, fala na rede. **Não** tem função de listar pastas nem de criar processos. Isso limita o que ele pode fazer, embora programas espertos carreguem funções só na hora.

## Nada disso é prova

Um leitor de PDF honesto também grava configuração e procura atualização. O que pesa é o **conjunto**, comparado com o que o programa **diz ser**.

## Cinco minutos, em uma ficha

```bash ficha.sh
#!/bin/bash
f="$1"
echo "TIPO      $(file -b "$f" | cut -d, -f1-2)"
echo "TAMANHO   $(stat -c %s "$f") bytes"
echo "SHA-256   $(sha256sum < "$f" | cut -c1-32)…"
echo "TEXTOS    $(strings -n 6 "$f" | wc -l)"
echo "ENDEREÇOS $(strings "$f" | grep -oE '\b([0-9]{1,3}\.){3}[0-9]{1,3}\b' | sort -u | paste -sd' ')"
echo "CAMINHOS  $(strings "$f" | grep -oE '^[a-z]*/\.[a-z.]+' | sort -u | paste -sd' ')"
```

```text saída
TIPO      ELF 64-bit LSB pie executable, x86-64
TAMANHO   16552 bytes
SHA-256   f8a7ceeb2d7c5b0313307611643d49ef…
TEXTOS    95
ENDEREÇOS 127.0.0.1
CAMINHOS  saida/.leitor.conf
```

- [ ] Tipo real, comparado com o nome
- [ ] Hash pesquisado
- [ ] Textos lidos, estranhezas anotadas
- [ ] Funções de rede, arquivo e processo
- [ ] Uma **hipótese** escrita antes de executar

> [!nao] Pré-visualizar também executa
>
> Miniaturas, painel de leitura e o duplo clique para “ver o que é” abrem o arquivo. Faça tudo no laboratório, pelo terminal.

> [!atencao] Ferramenta que resume
>
> O **capa**, livre, da Mandiant, lê o programa e diz em frases o que ele sabe fazer: “comunica por HTTP”, “codifica dados com XOR”.
