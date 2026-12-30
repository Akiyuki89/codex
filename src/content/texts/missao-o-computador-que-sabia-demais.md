> [!definicao]
>
> Esta **missão** reúne o módulo. Você recebe um pendrive (um arquivo de imagem) e um registro do servidor de arquivos. A direção tem três perguntas. O seu trabalho é responder o que os dados respondem, e parar ali.

> [!analogia] Quem comeu o último brigadeiro?
>
> Há farelo no sofá, e o cachorro está no sofá. Caso encerrado! Só que o farelo é de **biscoito**. O prato foi lavado, e quem lava prato não tem patas. O detetive bom não aponta ninguém. Ele diz: “alguém comeu depois das oito, e lavou o prato”.

```animacao
ultimo-brigadeiro
```

## Preparar

Em um Ubuntu ou Debian, de preferência em uma [máquina virtual](/conceitos/o-que-e-uma-maquina-virtual):

```bash
sudo apt install sleuthkit mtools dosfstools libimage-exiftool-perl python3
```

Salve e rode este programa em uma pasta vazia. **Não leia com muita atenção**: ele contém a resposta.

```bash cria_caso.sh
#!/bin/bash
set -eu
export MTOOLS_SKIP_CHECK=1 TZ=America/Sao_Paulo
mkdir -p rascunho && cd rascunho

python3 - <<'PY'
import zipfile
x = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
p = "http://schemas.openxmlformats.org"
def docx(nome, texto, autor, ultimo, criado, mudado):
    with zipfile.ZipFile(nome, "w") as z:
        z.writestr("[Content_Types].xml", f'{x}<Types xmlns="{p}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>')
        z.writestr("_rels/.rels", f'{x}<Relationships xmlns="{p}/package/2006/relationships"><Relationship Id="r1" Type="{p}/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')
        z.writestr("word/document.xml", f'{x}<w:document xmlns:w="{p}/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>{texto}</w:t></w:r></w:p></w:body></w:document>')
        z.writestr("docProps/core.xml", f'{x}<cp:coreProperties xmlns:cp="{p}/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:creator>{autor}</dc:creator><cp:lastModifiedBy>{ultimo}</cp:lastModifiedBy><dcterms:created xsi:type="dcterms:W3CDTF">{criado}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">{mudado}</dcterms:modified></cp:coreProperties>')
docx("redacao.docx", "Minhas férias na serra.", "sala3-pc07", "sala3-pc07", "2026-12-09T17:10:00Z", "2026-12-09T17:55:00Z")
docx("gabarito-final.docx", "Olimpíada 2026. 1-B 2-C 3-A 4-D 5-A", "Prof. Davi", "Prof. Davi", "2026-12-08T13:00:00Z", "2026-12-09T19:30:00Z")
PY

echo 'comprar cartolina; devolver o livro' > lembrete.txt
cp gabarito-final.docx musica-nova.mp3
touch -d '2026-12-09 15:02' redacao.docx; touch -d '2026-12-10 16:40' lembrete.txt
touch -d '2026-12-10 16:31' gabarito-final.docx; touch -d '2026-12-10 16:36' musica-nova.mp3

truncate -s 8M ../pendrive.img
mkfs.vfat -i 0A1B2C3D -n SEMNOME ../pendrive.img > /dev/null
mmd -i ../pendrive.img ::/musicas
mcopy -m -i ../pendrive.img redacao.docx gabarito-final.docx lembrete.txt ::/
mcopy -m -i ../pendrive.img musica-nova.mp3 ::/musicas/
mdel -i ../pendrive.img ::/gabarito-final.docx
cd .. && rm -r rascunho

cat > servidor.log <<'E'
2026-12-08T10:22:41-03:00 davi      criou  /professores/olimpiada/gabarito-final.docx
2026-12-09T16:30:08-03:00 davi      gravou /professores/olimpiada/gabarito-final.docx
2026-12-09T16:31:55-03:00 davi      compartilhou /professores/olimpiada com "Todos da escola"
2026-12-10T09:14:20-03:00 sala3     leu    /professores/olimpiada/gabarito-final.docx de sala3-pc02
2026-12-10T16:30:47-03:00 sala3     leu    /professores/olimpiada/gabarito-final.docx de sala3-pc07
2026-12-11T08:05:12-03:00 sala1     leu    /professores/olimpiada/gabarito-final.docx de sala1-pc11
2026-12-18T08:00:00-03:00 davi      parou de compartilhar /professores/olimpiada
E
echo "pronto: pendrive.img e servidor.log"
```

## O caso

> A prova da olimpíada foi em **18 de dezembro**. Três notas dez idênticas chamaram a atenção. Na sala 3, no computador 07, havia um **pendrive azul** esquecido. A sala 3 usa uma conta **única**, chamada `sala3`.
>
> 1. O gabarito esteve neste pendrive?
> 2. Quando, e de onde veio?
> 3. Quem foi?

## Investigue

**Passo 1.** Hash, cópia, hash.

**Passo 2.** Liste tudo, inclusive os apagados. *Dica: `fls -r`.*

**Passo 3.** Todos os arquivos são o que dizem ser? *Dica: `file`, depois de extrair com `icat`.*

**Passo 4.** O que dizem os metadados? *Dica: `exiftool`.*

**Passo 5.** Cruze com o `servidor.log`.

**Passo 6.** Responda às três perguntas, com o que **não** dá para dizer.

Pare aqui e tente.

## Solução

**1 e 2.** A cópia e a lista:

```bash
cp pendrive.img copia.dd && sha256sum pendrive.img copia.dd | cut -c1-24,65-
fls -r copia.dd | grep -v '^[vV]/'
```

```text saída
29416b5afbb50cb39ad3174f  pendrive.img
29416b5afbb50cb39ad3174f  copia.dd
r/r 3:	SEMNOME     (Volume Label Entry)
d/d 4:	musicas
+ r/r 519:	musica-nova.mp3
r/r 6:	redacao.docx
r/r * 9:	gabarito-final.docx
r/r 10:	lembrete.txt
```

Há um apagado, `gabarito-final.docx`. Desta vez, o nome veio inteiro: nomes longos são guardados à parte, e a primeira letra não se perde. E há uma pasta de músicas com **uma** música.

**3.** Extraia os dois e pergunte o que são:

```bash
icat -r copia.dd 9 > achado-apagado       # use os números da sua lista
icat copia.dd 519 > achado-musica
file achado-*
sha256sum achado-* | cut -c1-24,65-
```

```text saída
achado-apagado: Microsoft Word 2007+
achado-musica:  Microsoft Word 2007+
5cc1cc84ac16afd0e063375d  achado-apagado
5cc1cc84ac16afd0e063375d  achado-musica
```

A “música” é um documento do Word, **idêntico** ao apagado. Mesmo hash.

**4.** Quem fez, segundo a ficha:

```bash
exiftool -Creator -LastModifiedBy -ModifyDate achado-musica
```

```text saída
Creator                         : Prof. Davi
Last Modified By                : Prof. Davi
Modify Date                     : 2026:12:09 19:30:00Z

Olimpíada 2026. 1-B 2-C 3-A 4-D 5-A
```

É o arquivo do professor, sem mudança. A última gravação dele, 19h30 em UTC, bate com as **16h30** do servidor.

**5.** As datas no pendrive e no servidor:

```bash
fls -r -l -z America/Sao_Paulo copia.dd | grep -E 'docx|mp3|txt' | awk -F'\t' '{print $3, $2}'
grep leu servidor.log
```

```text saída
2026-12-10 16:36:00   musica-nova.mp3
2026-12-09 15:02:00   redacao.docx
2026-12-10 16:31:00   gabarito-final.docx
2026-12-10 16:40:00   lembrete.txt

2026-12-10T09:14:20 sala3     leu    /professores/olimpiada/gabarito-final.docx de sala3-pc02
2026-12-10T16:30:47 sala3     leu    /professores/olimpiada/gabarito-final.docx de sala3-pc07
2026-12-11T08:05:12 sala1     leu    /professores/olimpiada/gabarito-final.docx de sala1-pc11
```

O computador 07 leu o gabarito às **16h30** do dia 10. O arquivo foi gravado no pendrive às **16h31**, e a cópia disfarçada, às 16h36. As duas fontes combinam.

Neste treino, a data de gravação é a da cópia. Em um pendrive usado no Windows, olhe também a data de **criação**: a cópia costuma manter a data de modificação do original.

**6. As respostas:**

```text respostas.md
1. O gabarito esteve no pendrive?
   SIM. CONFIRMADO. Duas cópias idênticas: uma apagada, uma com nome de música.

2. Quando, e de onde veio?
   Em 10/12/2026, por volta das 16h31, compatível com a leitura feita pelo
   computador 07 da sala 3, às 16h30, na pasta do servidor.

3. Quem foi?
   INDETERMINADO. A conta sala3 é usada por todos. O pendrive não tem dono
   conhecido. O material não identifica uma pessoa.

TAMBÉM ACHAMOS
   A pasta ficou aberta para TODA a escola de 09/12 a 18/12. Outros dois
   computadores leram o arquivo. O vazamento pode ter mais de um caminho.
```

## A lição escondida

O achado mais importante **não** estava no pendrive. Por nove dias, qualquer aluno podia abrir o gabarito. Punir quem esqueceu o pendrive não conserta isso, e o autor pode ser outro.

O que muda: pasta com acesso só para quem precisa, alerta de compartilhamento aberto e conta **individual** nos computadores da sala.

## Como você foi?

- [ ] Calculou o hash antes de abrir
- [ ] Desconfiou da música
- [ ] Comparou os dois arquivos pelo hash
- [ ] Notou o compartilhamento com todos
- [ ] Respondeu “indeterminado” na terceira

A última é a mais difícil. Todo mundo quer um nome.

> [!nao] A redação não é prova
>
> `redacao.docx` foi feita no computador 07 no dia **anterior**. Pode ser da mesma pessoa, ou não. É uma pista para uma conversa, e não uma acusação.

> [!atencao] Monte o seu
>
> Mude os nomes e as datas do programa, esconda o arquivo de outro jeito e passe a imagem a alguém. Quem cria um caso aprende mais do que quem resolve.
