> [!definicao]
>
> **Firmware** é o programa que já vem gravado no aparelho: sistema, configurações e página de controle, tudo em um arquivo só. **Auditar** aqui é abrir esse arquivo e ler, como se lê um contrato antes de assinar.

> [!analogia] A casa mobiliada para alugar
>
> O anúncio diz “segura e reformada”. Na visita, você abre os armários. Há uma cópia da chave embaixo do tapete, que todo inquilino anterior conhece, uma janela dos fundos sem trinco e um botijão vencido. Nada disso estava no anúncio.

```animacao
casa-mobiliada
```

## Que arquivo é esse

Quase todo fabricante oferece a atualização para baixar. Esse arquivo é o firmware. Use sempre o **seu** aparelho ou um arquivo público do fabricante, confira o que a licença permite e trabalhe em uma máquina isolada.

Para este artigo criei um de mentira, da câmera imaginária *Olho Vivo*. Começamos perguntando o que ele é:

```bash
ls -l olhovivo-1.4.bin | awk '{print $5, "bytes"}'
head -c 26 olhovivo-1.4.bin; echo
grep -abo hsqs olhovivo-1.4.bin
```

```text saída
4160 bytes
OLHOVIVO FW 1.4 2016-05-02
64:hsqs
```

Um cabeçalho com nome e data e, na posição 64, quatro letras: `hsqs`. É a assinatura do **SquashFS**, um sistema de arquivos comprimido muito usado em aparelhos pequenos. Programas como o `binwalk` fazem essa procura por centenas de formatos de uma vez.

Recortamos a partir dali e abrimos:

```bash
tail -c +65 olhovivo-1.4.bin > raiz.sqfs
unsquashfs -q -n -d dentro raiz.sqfs > /dev/null
find dentro -type f | sort
```

```text saída
dentro/bin/busybox
dentro/etc/init.d/S50servicos
dentro/etc/nuvem.conf
dentro/etc/passwd
dentro/etc/ssl/camera.key
dentro/lib/libssl.so.1.0.0
dentro/www/index.html
```

É um Linux em miniatura. Nada foi executado: só lemos.

## Quatro perguntas

**1. Quem pode entrar?**

```bash
awk -F: '$3==0 {print $1, "tem poder total, shell:", $7}' dentro/etc/passwd
```

```text saída
root tem poder total, shell: /bin/sh
suporte tem poder total, shell: /bin/sh
```

Duas contas com poder total. A `suporte` não aparece no manual, e a senha dela, mesmo embaralhada, é **a mesma em todas as câmeras vendidas**.

**2. O que fica aberto?**

```bash
cat dentro/etc/init.d/S50servicos
```

```text saída
#!/bin/sh
/usr/sbin/telnetd -p 2323 &
/usr/sbin/httpd -h /www -p 80
```

O `telnetd` oferece um terminal pela rede, sem cifra, na porta 2323. Também não está no manual.

**3. Que segredos vieram junto?**

```bash
grep -rnE 'chave|senha|token' dentro/etc/*.conf
grep -rl 'PRIVATE KEY' dentro
grep -rn 'verificar_certificado' dentro/etc
```

```text saída
2:chave_api=OV-EXEMPLO-0000-IGUAL-EM-TODAS
dentro/etc/ssl/camera.key
dentro/etc/nuvem.conf:3:verificar_certificado=nao
```

A chave da nuvem, igual em todas. A chave privada da página de configuração, também igual em todas, o que torna o cadeado do navegador decorativo. E a câmera não confere com quem está falando.

**4. De quando são as peças?**

```bash
strings dentro/bin/busybox dentro/lib/libssl.so.1.0.0
```

```text saída
BusyBox v1.19.4 (2012-06-11 10:22:31 UTC)
OpenSSL 1.0.1e 11 Feb 2013
```

Bibliotecas de 2012 e 2013. A família 1.0.1 do OpenSSL é a do *Heartbleed*, falha que deixava ler pedaços da memória, corrigida em 2014 na versão 1.0.1g. Este firmware diz ser de 2016.

## O que a escola faz com isso

| Achado | Quem resolve | Enquanto isso |
| --- | --- | --- |
| conta escondida | fabricante | isolar a câmera na rede |
| telnet aberto | fabricante | bloquear a porta 2323 |
| chave igual em todas | fabricante | sem acesso à internet |
| peças velhas | fabricante | trocar de modelo no próximo orçamento |

Leo escreveu ao fabricante com os quatro itens, sem publicar nada, e deu prazo. É a [divulgação coordenada](/conceitos/programa-de-recompensa-e-canal-de-denuncia).

## Do outro lado: se você fabrica

- [ ] Nenhuma senha igual em dois aparelhos. A primeira configuração obriga a criar uma.
- [ ] Chave gerada **no aparelho**, na primeira vez que liga, e nunca dentro do arquivo.
- [ ] Serviço de manutenção desligado na versão de venda.
- [ ] Lista de peças (SBOM) gerada a cada versão, com aviso quando uma delas tiver falha.
- [ ] **Atualização assinada**: o aparelho confere a assinatura antes de gravar.

O último item merece uma prova. Sem ele, um arquivo trocado no caminho vira o novo dono do aparelho:

```bash
openssl genpkey -algorithm ed25519 -out fabrica.key 2>/dev/null
openssl pkey -in fabrica.key -pubout -out fabrica.pub
openssl pkeyutl -sign -inkey fabrica.key -rawin -in olhovivo-1.4.bin -out fw.sig

confere() { openssl pkeyutl -verify -pubin -inkey fabrica.pub -rawin -in "$1" -sigfile fw.sig; }
confere olhovivo-1.4.bin
cp olhovivo-1.4.bin trocado.bin; printf 'x' >> trocado.bin
confere trocado.bin
```

```text saída
Signature Verified Successfully
Signature Verification Failure
```

Um byte a mais e o arquivo é recusado. O aparelho carrega só a chave pública, que não serve para assinar.

> [!nao] Leia, não rode
>
> Firmware baixado é arquivo desconhecido. Abra em máquina virtual, sem rede e com usuário comum. Extrair já é tarefa que merece cuidado, porque programas que abrem arquivos também têm falhas.

> [!atencao] Pergunte antes de comprar
>
> “Vocês entregam a lista de componentes e por quanto tempo corrigem falhas?” A resposta, ou o silêncio, economiza a auditoria.

## Fontes

- [OWASP Internet of Things: projetos de teste e análise de firmware](https://owasp.org/www-project-internet-of-things/)
- [ETSI EN 303 645](https://www.etsi.org/deliver/etsi_en/303600_303699/303645/)
