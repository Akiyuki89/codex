> [!definicao]
>
> A DigitalOcean tem **quatro lugares** para guardar arquivos: o **disco do Droplet**, os **Volumes**, o **Spaces** e o **Network File Storage**. Eles diferem em uma pergunta: **quem** precisa ler, e de que jeito.

> [!analogia] Os lugares de guardar em casa
>
> A **gaveta da mesa** vem com a mesa e vai embora com ela. O **HD externo** você tira de um computador e põe em outro. O **depósito** guarda milhares de caixas, e você pede cada uma pelo número. O **armário da sala** fica aberto para a família inteira ao mesmo tempo.

```animacao
lugares-de-guardar-digitalocean
```

## Lado a lado

| | Disco do Droplet | [Volume](/conceitos/volumes-da-digitalocean) | [Spaces](/conceitos/spaces) | [Network File Storage](/conceitos/network-file-storage) |
| --- | --- | --- | --- | --- |
| É como | Gaveta da mesa | HD externo | Depósito | Armário da sala |
| Quantas máquinas | Uma | Uma por vez | Todas, pela web | Até 32 |
| Se o Droplet for destruído | Some | Fica | Fica | Fica |
| Como o programa lê | Arquivo comum | Arquivo comum | Pedido HTTP (API S3) | Arquivo comum |
| Preço | Incluído | US$ 0,10 por GiB | US$ 5 com 250 GiB | A partir de US$ 0,15 por GiB |
| Mínimo | — | 1 GiB | US$ 5 por mês | 50 GiB |

Preços por mês, conferidos em 27/12/2026.

## Qual usar

| Preciso guardar | Lugar |
| --- | --- |
| O sistema e os programas | Disco do Droplet |
| Os dados de um banco que eu mesmo instalei | Volume |
| Foto, vídeo e PDF que os usuários enviam | Spaces |
| Cópias de segurança | Spaces |
| Uma pasta que cinco servidores leem e escrevem | Network File Storage |
| Clientes, pedidos e estoque | Um [banco gerenciado](/conceitos/bancos-gerenciados-da-digitalocean), não arquivo |

```ramos
O que vou guardar?
  Dados com busca e relação
    Banco gerenciado
  Arquivos
    Lidos pela web ou por muitos programas
      Spaces
    Lidos como pasta
      Por uma máquina
        Volume
      Por várias ao mesmo tempo
        Network File Storage
```

## O erro que todo mundo comete uma vez

O usuário envia a foto de perfil, e o programa salva em `/var/www/uploads`. Funciona por meses. Aí o site cresce, entra um segundo servidor, e metade das fotos some: cada servidor só tem as que ele recebeu.

A saída é guardar no **Spaces** desde o começo e deixar no banco só o **endereço** da foto.

> [!sim] Comece pelo Spaces
>
> Na dúvida, com arquivo de usuário, comece por ele. É o que menos prende você a uma máquina, e a [CDN](/conceitos/cdn-do-spaces) vem junto.

> [!nao] Banco dentro de pasta compartilhada
>
> Rodar PostgreSQL ou MySQL com os dados em pasta de rede dividida com outros é receita de lentidão e de dado corrompido. Banco quer um disco só dele.

> [!atencao] Nenhum deles é backup sozinho
>
> Apagar por engano apaga em todos. Volume tem [snapshot](/conceitos/snapshots-na-digitalocean); Spaces não tem backup embutido, e pede [versionamento](/conceitos/ciclo-de-vida-no-spaces) ou cópia em outro bucket.
