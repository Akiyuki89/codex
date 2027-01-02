> [!definicao]
>
> A Lambda roda código de milhares de clientes no mesmo computador. Um **contêiner** é leve, e divide o coração do sistema com os vizinhos. Uma **máquina virtual** comum isola bem, e demora para ligar. O **Firecracker** é o meio que a AWS criou: uma máquina virtual mínima, a **microVM**.

> [!analogia] Hotel-cápsula
>
> Uma barraca de camping monta em um minuto, e a parede é de pano. Uma casa tem parede de tijolo, e leva meses. O **hotel-cápsula** tem parede rígida, porta própria e nada além da cama. Fica pronto na hora, e cabem centenas no prédio.

```animacao
hotel-capsula-aws
```

## Três paredes

| | Contêiner | Máquina virtual comum | microVM |
|---|---|---|---|
| Coração do sistema (*kernel*) | o mesmo para todos | um por máquina | um por máquina |
| Para ligar | milésimos de segundo | muitos segundos | por volta de um oitavo de segundo |
| Memória gasta pela própria parede | quase nada | dezenas a centenas de MB | menos de 5 MB |
| Se alguém fura o kernel | alcança os vizinhos | fica preso na sua máquina | fica preso na sua máquina |

Os números da microVM são os publicados pelo projeto. Eles contam até o programa inicial começar, e **não** incluem ligar o seu código.

## O que foi tirado

Uma máquina virtual comum finge ser um computador completo: placa de vídeo, USB, som, disquete. Cada peça fingida é código, demora e mais um lugar para falhas. O Firecracker finge quase nada:

```arvore
microvm/
├── disco/ # um arquivo no computador, visto como disco
├── rede/ # uma placa, ligada a uma porta do computador
├── vsock/ # um canal direto com o lado de fora
├── console/ # texto, para diagnóstico
└── botao-de-desligar/ # o teclado existe só para isso
```

Não há BIOS: ele carrega o Linux direto na memória. Em volta do processo, há ainda uma segunda cerca, o *jailer*: ele tira permissões, limita as chamadas ao sistema e prende o processo em uma pasta.

## Quanto cabe em um computador

O que decide é a memória que a parede ocupa. A conta, para funções pequenas de 128 MB em uma máquina de 384 GB:

```py cabem.py
TOTAL = 384 * 1024                      # MB
for nome, parede in (("VM comum (parede de 130 MB)", 130), ("microVM (parede de 5 MB)", 5)):
    for uso in (128, 30):
        print(f"{nome:<28} função usando {uso:>3} MB: cabem {TOTAL // (uso + parede):>6,}".replace(",", "."))
```

```text aritmética, com o valor da VM comum suposto
VM comum (parede de 130 MB)  função usando 128 MB: cabem  1.524
VM comum (parede de 130 MB)  função usando  30 MB: cabem  2.457
microVM (parede de 5 MB)     função usando 128 MB: cabem  2.956
microVM (parede de 5 MB)     função usando  30 MB: cabem 11.234
```

A segunda linha de cada grupo explica outra parte do segredo: a maioria das funções usa **menos** do que reservou, e a memória só é gasta quando tocada. Assim, a AWS consegue prometer mais do que existe, e precisa vigiar para nunca faltar.

## Fotografia da memória

Uma microVM pode ser **congelada**: a memória inteira vira um arquivo. Ligar de novo é carregar a foto, e não refazer o caminho. O [SnapStart](/conceitos/snapstart-na-lambda) usa essa ideia: a função é iniciada uma vez, fotografada, e cada cópia nova parte da foto.

A foto traz uma armadilha. Tudo o que foi sorteado antes dela, como uma semente de números aleatórios ou um identificador, sai **igual** em todas as cópias. Sorteie depois de acordar.

## Por que isso é bom para você

- **Segurança**: o código de outro cliente está atrás de uma parede de máquina virtual, e não de um contêiner.
- **Nunca se misturam**: um ambiente da Lambda atende sempre a mesma função, da mesma conta.
- **Você pode usar**: o projeto é aberto, e empresas de fora o usam para rodar código de clientes.

```ramos
Você precisa do Firecracker?
Roda o seu próprio código, em contêineres -> não; ele já está por baixo da Lambda
Executa código enviado por estranhos -> estude; um contêiner comum é pouco
Quer só ligar mais rápido -> não; olhe para o tamanho do pacote e o início do seu programa
```

Ele precisa de acesso à virtualização do processador. Numa instância comum do EC2, isso só existe em alguns tipos que aceitam virtualização aninhada, ou nas **metal**. Este artigo não executou uma microVM: as medidas vêm da documentação do projeto.

> [!atencao] Partida fria não é culpa da microVM
>
> Ligar a parede leva uma fração de segundo. O resto é baixar o pacote, iniciar a linguagem e rodar o **seu** código de início: abrir conexões, ler segredos, carregar bibliotecas. É ali que se ganha tempo.
