> [!definicao]
>
> **Metadados** são informações sobre o arquivo, gravadas dentro dele: autor, data, programa, aparelho, coordenadas. Ficam fora da vista e viajam junto.

> [!analogia] O verso da foto antiga
>
> Na frente, duas crianças na praia. No verso, a lápis: “Caio e Ana, casa da tia Nair, rua das Acácias, 40, janeiro”. Quem recebe a foto e só olha a frente acha que é uma foto na praia. O verso foi junto.

```animacao
verso-da-foto
```

## Olhar o verso

Criei uma imagem de um ponto só e gravei nela o que um celular gravaria:

```bash
exiftool -s -Artist -Model -DateTimeOriginal -GPSPosition horta.jpg
```

```text saída
Artist                          : Lia
Model                           : Celular X
DateTimeOriginal                : 2026:12:10 10:42:00
GPSPosition                     : 15 deg 48' 0.00" S, 47 deg 54' 0.00" W
```

Quem, com que aparelho, quando e **onde**. Com precisão de poucos metros, na vida real.

As grandes redes sociais costumam retirar a localização ao publicar. O envio como **documento**, por e-mail ou no **site da escola** leva tudo. Aqui estão as fotos da festa junina, com crianças.

## Limpar

```bash
exiftool -all= -overwrite_original horta.jpg
exiftool -s -Artist -Model -DateTimeOriginal -GPSPosition horta.jpg | wc -l
```

```text saída
0
```

Nenhuma linha. Em fotos de verdade, retirar tudo pode girar a imagem, porque a orientação também mora ali. Trate a imagem primeiro e limpe depois.

## Documentos contam mais

Um arquivo do Word é um pacote com várias peças dentro. Este foi montado para o exemplo:

```py por_dentro.py
import re
import zipfile

with zipfile.ZipFile("oficio.docx") as z:
    for parte, campos in {"docProps/core.xml": ("dc:creator", "cp:lastModifiedBy", "cp:revision"),
                          "docProps/app.xml": ("Template",), "word/comments.xml": ("w:t",)}.items():
        texto = z.read(parte).decode()
        for c in campos:
            for v in re.findall(rf"<{c}>(.*?)</{c}>", texto):
                print(f"{c:<18} {v}")
```

O resultado:

```text saída
dc:creator         Eva Nunes
cp:lastModifiedBy  eva.nunes.adm
cp:revision        14
Template           \\srv-arquivos\modelos\oficio.dotx
w:t                tirar esta parte antes de publicar
```

De um ofício público saíram o nome da **conta de administração** da Eva, o nome do **servidor de arquivos** e um comentário que a Marta pediu para tirar.

## A tarja que não cobre

Alguém desenha um retângulo preto sobre o CPF e exporta em PDF. O texto continua **por baixo**: seleciona-se, copia-se, cola-se. O mesmo vale para borrão leve, que em certos casos se desfaz.

O caminho seguro:

1. **apague** o texto no original, trocando por “[removido]”; ou
2. use a função de **redação** do editor de PDF, que elimina o conteúdo;
3. confira: abra o arquivo final, selecione tudo, copie e cole em um bloco de notas.

O terceiro passo leva dez segundos e já teria evitado vergonhas de tribunais e governos.

## Fazer sozinho não funciona

Ninguém lembra toda vez. Ponha no caminho de publicação:

- [ ] o site limpa as fotos ao receber;
- [ ] documentos públicos saem em PDF, por um modelo sem dados pessoais;
- [ ] o Word tem o **Inspetor de Documento**; use antes de enviar para fora;
- [ ] localização da câmera desligada nos celulares da escola;
- [ ] uma pessoa abre as propriedades do que já está no ar, uma vez por semestre.

Do outro lado, para a [perícia](/conceitos/navegador-e-mail-e-documentos), esses mesmos campos são valiosos. E falsificáveis, como o exemplo mostrou: escrevi neles o que quis.

> [!nao] Tudo fabricado
>
> A foto tem um ponto e as coordenadas são arredondadas. O documento foi montado à mão, com pessoas do curso.

> [!atencao] Abra um dos seus
>
> Baixe um PDF do site da escola e veja as propriedades. O campo “autor” costuma ser a primeira surpresa.

## Fontes

- [ExifTool](https://exiftool.org/)
- [Microsoft: Inspetor de Documento](https://support.microsoft.com/en-us/office/remove-hidden-data-and-personal-information-by-inspecting-documents-presentations-or-workbooks-356b7b5d-77af-44fe-a07f-9aa4d085966f)
